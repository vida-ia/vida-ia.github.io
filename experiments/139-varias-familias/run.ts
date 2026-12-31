/** Usage: run.ts SEED [OUT]. Do parasites keep more families living together? Six programs of an adapted population, unlike each other and able to live alone, start a world with as many copies each. With parasites of two strengths, with as many deaths in each tick but of anyone, or with neither; it counts the living of each family. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites, within } from '../102-parasitos/parasites.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '139'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Adapted to feasts by then. */
const START = CHANGE + 40_000;
/** With this step no program pays more than the least. */
const NO_STEP = 256;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 4_000;
/** Ticks of a contest when it counts how many are left of each half. */
const LOOKS = [500, 1_000, 2_000, CONTEST];
/** Families in a world. */
const FAMILIES = 6;
/** Any two of them differ in more instructions than this: a parasite that knows one enters the other less than once in a thousand tries. */
const UNLIKE = 9;
const REPEATS = 4;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** Those of experiment 112; the young in each victim are given apart. */
const RULES = { fit: 0.5, death: 0.005, most: 20_000, learn: 0.1, aligned: true };
/** Ticks that a program has to live alone, and how many of the most common ones are tried. */
const TRIAL = 1_000;
const TRIED = 60;
const BROODS = { middle: 3, high: 8 };
const FIRST = 100;
/** Chance that a parasite comes from outside in a tick. */
const ARRIVAL = 0.05;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const own: SimConfig = { ...base };
  const world = stockedWorld(own, seed);
  const luck = new Rng(seed + 1_000_000);
  const living = () => world.organisms().map((o) => o.genome.slice());
  while (world.tick < START && world.organisms().length > 0) {
    if (world.tick === CHANGE) Object.assign(own, FOOD.feasts);
    world.step();
    if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
  }
  const start = living();
  /** Whether a world with only copies of it is still full after a while without parasites: some common programs are sterile. */
  const lives = (program: Genome) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const arena = new World(config, seed + 5_000_000, []);
    scatter(arena, config, () => program);
    const chance = new Rng(seed + 6_000_000);
    while (arena.tick < TRIAL && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
    }
    return arena.organisms().length >= EACH / 2;
  };
  /** The most common programs that can live alone and are unlike all those already chosen; null if there are not enough. */
  const choose = () => {
    const count = new Map<string, { program: Genome; times: number }>();
    for (const g of start) {
      const seen = count.get(g.join());
      if (seen) seen.times++;
      else count.set(g.join(), { program: g, times: 1 });
    }
    const chosen: Genome[] = [];
    let tried = 0;
    for (const { program } of [...count.values()].sort((a, b) => b.times - a.times)) {
      if (chosen.length === FAMILIES || tried === TRIED) break;
      if (chosen.some((other) => within(other, program, UNLIKE))) continue;
      tried++;
      if (lives(program)) chosen.push(program);
    }
    return chosen.length === FAMILIES ? chosen : null;
  };
  /** Living of each family at each look, and deaths by parasites in each tick; without parasites, those given happen to anyone. */
  const contest = (programs: Genome[], brood: number | null, deaths: number[] | null, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => programs[founder % FAMILIES]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites({ ...RULES, brood: brood ?? 0 }, brood ? Array.from({ length: FIRST }, () => programs[fate.below(FAMILIES)]) : [], fate);
    const looks: number[][] = [];
    const killed: number[] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (brood) {
        const now = arena.organisms();
        if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
        const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
        killed.push(arena.clear((cell) => dead.has(cell)));
      } else if (deaths) {
        const now = arena.organisms();
        const dead = new Set<number>();
        while (dead.size < Math.min(deaths[arena.tick - 1], now.length)) dead.add(now[fate.below(now.length)].cell);
        arena.clear((cell) => dead.has(cell));
      }
      if (!LOOKS.includes(arena.tick)) continue;
      const left = Array<number>(FAMILIES).fill(0);
      for (const o of arena.organisms()) left[o.founder % FAMILIES]++;
      looks.push(left);
    }
    return { looks, killed };
  };
  const games = (programs: Genome[]) => Array.from({ length: REPEATS }, (_, i) => {
    const s = seed * 10 + i;
    const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
    const pair = (brood: number) => {
      const sick = contest(programs, brood, null, s);
      return { sick: sick.looks, chance: contest(programs, null, sick.killed, s).looks, deaths: sum(sick.killed) };
    };
    return { healthy: contest(programs, null, null, s).looks, middle: pair(BROODS.middle), high: pair(BROODS.high) };
  });
  const chosen = start.length === 0 ? null : choose();
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, living: start.length, games: chosen && games(chosen) }));
  renameSync(`${target}.tmp`, target);
}
