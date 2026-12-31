/** Usage: run.ts SEED [OUT]. Do programs that evolve while mixing come to bear it? Without paying for length and without parasites, each world adapts to feasts twice from the same start: always mixing with anyone, or breeding alone. Then half of each population always mixes and the other half, with the same programs, breeds alone. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { likeness } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { core } from '../115-donde-no-miran/core.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '142'}`);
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
/** Pairs of programs compared to see how alike a population is. */
const PAIRS = 1_000;
const REPEATS = 4;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** Programs alive once adapted to feasts, all mixing since the change or none. */
  const adapted = (mixed: boolean) => {
    const own: SimConfig = { ...base, lengthCost: 0, upkeepStep: NO_STEP };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    while (world.tick < START && world.organisms().length > 0) {
      if (world.tick === CHANGE) Object.assign(own, FOOD.feasts, mixed ? { mixRate: 1, mixAnywhere: true } : {});
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms().map((o) => o.genome.slice());
  };
  /** Living of the half that mixes and of the other at each look. */
  const contest = (start: Genome[], s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, lengthCost: 0, upkeepStep: NO_STEP, mixRate: 1, mixAnywhere: true, mixOnly: 'even' };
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
  const middle = (values: number[]) => values.sort((a, b) => a - b)[values.length >> 1];
  const side = (mixed: boolean) => {
    const start = adapted(mixed);
    if (start.length === 0) return null;
    const pick = new Rng(seed + 4_000_000);
    let alike = 0;
    for (let i = 0; i < PAIRS; i++) alike += likeness(start[pick.below(start.length)], start[pick.below(start.length)]) / PAIRS;
    return {
      living: start.length, alike, length: middle(start.map((g) => g.length / 3)), core: middle(start.map((g) => core(g).length / 3)),
      looks: Array.from({ length: REPEATS }, (_, i) => contest(start, seed * 10 + i)),
    };
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, alone: side(false), mixed: side(true) }));
  renameSync(`${target}.tmp`, target);
}
