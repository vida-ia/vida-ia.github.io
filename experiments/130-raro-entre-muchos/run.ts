/** Usage: run.ts SEED [OUT]. Is it better to be rare in a varied population? Copies of one program of an adapted population share a world with other programs of it, unlike that one; the copies are one founder of each twenty, or half of them. With parasites of two strengths or with none. As a control, a rare program among copies of it that carry filler, without parasites. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites, within } from '../102-parasitos/parasites.ts';
import { padded } from '../114-relleno-que-protege/filler.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '130'}`);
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
const CONTEST = 2_000;
/** Ticks of a contest when it counts how many are left of each half. */
const LOOKS = [250, 500, 1_000, CONTEST];
/** Instructions of filler, besides the jump over them. */
const PAD = 12;
/** One of each so many founders is a copy of the program: rare, or common. */
const RARE = 20;
const COMMON = 2;
/** The two programs differ in more instructions than this: a parasite that knows one enters the other less than once in a thousand tries. */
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
const TRIED = 20;
const BROODS = { middle: 3, strong: 20 };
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
  /** The most common program of those that can live alone, and all the others that are unlike it; null if there is none among the first ones. */
  const top = () => {
    const count = new Map<string, { program: Genome; times: number }>();
    for (const g of start) {
      const seen = count.get(g.join());
      if (seen) seen.times++;
      else count.set(g.join(), { program: g, times: 1 });
    }
    const first = [...count.values()].sort((a, b) => b.times - a.times).slice(0, TRIED).find((c) => lives(c.program));
    return first && { ...first, others: start.filter((g) => !within(g, first.program, UNLIKE)) };
  };
  /** Descendants of the copies of the program and of the others at each look. */
  const contest = (program: Genome, others: Genome[], every: number, brood: number | null, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    const founders = Array.from({ length: EACH * 2 }, (_, i) => (i % every === 0 ? program : others[pick.below(others.length)]));
    scatter(arena, config, (founder) => founders[founder]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites({ ...RULES, brood: brood ?? 0 }, brood ? Array.from({ length: FIRST }, () => founders[fate.below(EACH * 2)]) : [], fate);
    const looks: [number, number][] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (brood) {
        const now = arena.organisms();
        if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
        const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
        arena.clear((cell) => dead.has(cell));
      }
      if (!LOOKS.includes(arena.tick)) continue;
      const left = arena.organisms();
      const copies = left.filter((o) => o.founder % every === 0).length;
      looks.push([copies, left.length - copies]);
    }
    return looks;
  };
  const all = (program: Genome, others: Genome[], every: number, brood: number | null) => Array.from({ length: REPEATS }, (_, i) => contest(program, others, every, brood, seed * 10 + i));
  const both = (brood: number | null) => ({ rare: all(first!.program, first!.others, RARE, brood), common: all(first!.program, first!.others, COMMON, brood) });
  /** The program without filler among copies with it: known to win if there are no parasites. */
  const light = (program: Genome) => {
    const rng = new Rng(seed + 3_000_000);
    return all(program, [padded(program, Uint8Array.from({ length: PAD * 3 }, () => rng.below(256)))], RARE, null);
  };
  const first = start.length === 0 ? undefined : top();
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: start.length, first: first && first.others.length > 0 ? {
      times: first.times, others: first.others.length, healthy: both(null), middle: both(BROODS.middle), strong: both(BROODS.strong), light: light(first.program),
    } : null,
  }));
  renameSync(`${target}.tmp`, target);
}
