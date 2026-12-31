/** Usage: run.ts SEED [OUT]. Does mixing break long programs less? Each world adapts twice, paying for each instruction and without paying, which makes programs longer. Then, with length free for all and no parasites, half of each population mixes with anyone and the other half, with the same programs, breeds alone. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { likeness } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '140'}`);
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
/** Chances that a birth mixes. */
const RATES = { always: 1, tenth: 0.1 };
const REPEATS = 4;
/** Pairs of programs compared to see how alike a population is. */
const PAIRS = 1_000;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** Programs alive once adapted to feasts, when each instruction adds so much to the price of reproducing. */
  const adapted = (lengthCost: number) => {
    const own: SimConfig = { ...base, lengthCost, ...(lengthCost ? {} : { upkeepStep: NO_STEP }) };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    while (world.tick < START && world.organisms().length > 0) {
      if (world.tick === CHANGE) Object.assign(own, FOOD.feasts);
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms().map((o) => o.genome.slice());
  };
  /** Living of the half that mixes and of the other at each look. */
  const contest = (start: Genome[], mixRate: number, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, lengthCost: 0, upkeepStep: NO_STEP, mixRate, mixAnywhere: true, mixOnly: 'even' };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    const founders = Array.from({ length: EACH }, () => start[pick.below(start.length)]);
    scatter(arena, config, (founder) => founders[founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const looks: [number, number][] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (!LOOKS.includes(arena.tick)) continue;
      const left = arena.organisms();
      const mixers = left.filter((o) => o.founder % 2 === 0).length;
      looks.push([mixers, left.length - mixers]);
    }
    return looks;
  };
  const side = (lengthCost: number) => {
    const start = adapted(lengthCost);
    if (start.length === 0) return null;
    const all = (rate: number) => Array.from({ length: REPEATS }, (_, i) => contest(start, rate, seed * 10 + i));
    const pick = new Rng(seed + 4_000_000);
    let alike = 0;
    for (let i = 0; i < PAIRS; i++) alike += likeness(start[pick.below(start.length)], start[pick.below(start.length)]) / PAIRS;
    return { alike, lengths: start.map((g) => g.length / 3).sort((a, b) => a - b), always: all(RATES.always), tenth: all(RATES.tenth) };
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, paid: side(1), free: side(0) }));
  renameSync(`${target}.tmp`, target);
}
