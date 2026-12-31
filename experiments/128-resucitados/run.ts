/** Usage: run.ts SEED [OUT]. A population lives with aggressive parasites; then its programs of 500 or 5,000 ticks ago, or those from before the parasites, come back and share a world with those of now, with the parasites of now or with none. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites } from '../102-parasitos/parasites.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '128'}`);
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
const CONTEST = 3_000;
/** Ticks of a contest when it counts how many are left of each half. */
const LOOKS = [500, 1_000, CONTEST];
/** How long ago the programs that come back lived. */
const AGO = [500, 5_000] as const;
/** Ticks with the parasites; most of the growth of experiment 124 came in the first 5,000. */
const SPURT = 20_000;
const REPEATS = 4;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** The parasites of experiment 112. */
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000, learn: 0.1, aligned: true };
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
  /** Share of the first half at each look; null if it is empty by then. Its parasites are those given, or none. */
  const contest = (first: Genome[], second: Genome[], keys: readonly Genome[] | null, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const halves = [pickGenomes(first, EACH, new Rng(s)), pickGenomes(second, EACH, new Rng(s + 500_000))];
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => halves[founder % 2][founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites(RULES, keys ?? [], fate);
    const shares: (number | null)[] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (keys) {
        const now = arena.organisms();
        if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
        const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
        arena.clear((cell) => dead.has(cell));
      }
      if (!LOOKS.includes(arena.tick)) continue;
      const left = arena.organisms();
      shares.push(left.length ? left.filter((o) => o.founder % 2 === 0).length / left.length : null);
    }
    return shares;
  };
  /** Means over the repeats at each look; null if some world is empty by then. */
  const contests = (first: Genome[], second: Genome[], keys: readonly Genome[] | null, n: number) => {
    const all = Array.from({ length: REPEATS }, (_, i) => contest(first, second, keys, seed * 100 + n * REPEATS + i));
    return LOOKS.map((_, look) => (all.some((c) => c[look] === null) ? null : all.reduce((t, c) => t + c[look]!, 0) / REPEATS));
  };
  /** Its life with the parasites: programs of the past, those of now and the parasites of now. */
  const grow = () => {
    if (start.length === 0) return null;
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const founders = pickGenomes(start, EACH * 2, new Rng(seed + 6_000_000));
    const past = new World(config, seed + 7_000_000, []);
    scatter(past, config, (founder) => founders[founder]);
    const chance = new Rng(seed + 8_000_000);
    const fate = new Rng(seed + 9_000_000);
    const parasites = new Parasites(RULES, Array.from({ length: FIRST }, () => founders[fate.below(founders.length)]), fate);
    const before = new Map<number, Genome[]>();
    while (past.tick < SPURT && past.organisms().length > 0) {
      past.step();
      past.clear(() => chance.chance(ACCIDENT));
      const now = past.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => past.organismAt(cell)?.genome ?? null);
      past.clear((cell) => dead.has(cell));
      const ago = SPURT - past.tick;
      if (AGO.some((a) => a === ago)) before.set(ago, past.organisms().map((o) => o.genome.slice()));
    }
    if (past.organisms().length === 0 || parasites.keys.length === 0) return null;
    return { before, now: past.organisms().map((o) => o.genome.slice()), keys: parasites.keys };
  };
  const life = grow();
  const mean = (programs: Genome[]) => programs.reduce((t, g) => t + g.length / 3, 0) / programs.length;
  const duel = (ago: (typeof AGO)[number] | null, sick: boolean, n: number) => contests(ago === null ? start : life!.before.get(ago)!, life!.now, sick ? life!.keys : null, n);
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, life: life && {
      parasites: life.keys.length, length: { now: mean(life.now), ago500: mean(life.before.get(500)!), ago5000: mean(life.before.get(5_000)!), first: mean(start) },
      sick500: duel(500, true, 0), sick5000: duel(5_000, true, 1), healthy500: duel(500, false, 2), healthy5000: duel(5_000, false, 3),
      sickFirst: duel(null, true, 4), healthyFirst: duel(null, false, 5),
    },
  }));
  renameSync(`${target}.tmp`, target);
}
