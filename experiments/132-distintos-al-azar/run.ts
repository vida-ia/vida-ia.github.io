/** Usage: run.ts SEED [OUT]. Is it enough that children are different, or must they inherit pieces that work? Two halves with the same programs of an adapted population share a world, with parasites or without them: one that mixes against one that never does, one whose children get random instructions wherever mixing would have changed them against one that never mixes, and the first against the second. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites } from '../102-parasitos/parasites.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '132'}`);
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
const LOOKS = [250, 500, 1_000, CONTEST];
/** Chance that a birth mixes, or gets noise. */
const RATE = 0.1;
const REPEATS = 4;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** Those of experiment 112; the young in each victim are given apart. */
const RULES = { fit: 0.5, death: 0.005, most: 20_000, learn: 0.1, aligned: true };
const BROODS = { high: 8, strong: 20 };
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
  /** Living of the first half and of the other at each look. */
  const contest = (rival: Partial<SimConfig>, brood: number | null, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, mixAnywhere: 'side', ...rival };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    const founders = Array.from({ length: EACH }, () => start[pick.below(start.length)]);
    scatter(arena, config, (founder) => founders[founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites({ ...RULES, brood: brood ?? 0 }, brood ? Array.from({ length: FIRST }, () => founders[fate.below(EACH)]) : [], fate);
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
      const mixers = left.filter((o) => o.founder % 2 === 0).length;
      looks.push([mixers, left.length - mixers]);
    }
    return looks;
  };
  const all = (rival: Partial<SimConfig>, brood: number | null) => Array.from({ length: REPEATS }, (_, i) => contest(rival, brood, seed * 10 + i));
  const each = (rival: Partial<SimConfig>) => ({ healthy: all(rival, null), high: all(rival, BROODS.high), strong: all(rival, BROODS.strong) });
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, living: start.length, first: start.length ? {
    /** The first half mixes and the other never does. */
    mixed: each({ mixRate: RATE, oddMixRate: 0 }),
    /** The first half never mixes and the other gets noise. */
    noise: each({ mixRate: 0, oddMixRate: RATE, oddNoise: true }),
    /** The first half mixes and the other gets noise. */
    both: each({ mixRate: RATE, oddNoise: true }),
  } : null }));
  renameSync(`${target}.tmp`, target);
}
