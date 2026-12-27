/** Usage: run.ts SEED. Two sisters adapted to different food share a world with a food in each half and a barrier between them, with one parent or mixing with anyone, choosing the partner or not. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/070');
const target = `${out}/${seed}.json`;
/** Ticks of the common past, of the time apart and of the time in one world. */
const PAST = 25_000;
const APART = 40_000;
const TOGETHER = 25_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
const SIDE = 600;
const CONTEST = 3_000;
const REPEATS = 2;
/** Same energy per tick, in many small packets or in few big ones. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
type Food = keyof typeof FOOD;
/** Chance that a step or a birth into the other half goes ahead. */
const CROSSING = 0.01;
/** Every birth mixes, except with one parent; the partner is the most alike of those met in the whole world. */
const ARMS = {
  clonal: { mixRate: 0 },
  one: { mixRate: 1, mixAnywhere: true, mixAmong: 1 },
  two: { mixRate: 1, mixAnywhere: true, mixAmong: 2 },
  ten: { mixRate: 1, mixAnywhere: true, mixAmong: 10 },
} as const;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** Runs a world with accidents after the calm. */
  const run = (world: World, luck: Rng, ticks: number, calm = 0) => {
    while (world.tick < ticks && world.organisms().length > 0) {
      world.step();
      if (world.tick > calm) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms();
  };
  const copies = (living: readonly { genome: Genome }[]) => living.map((o) => o.genome.slice());
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  /** Mean share of a against b on one food, without mutation; null if some world ends empty. */
  const duel = (a: Genome[], b: Genome[], food: Food) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let k = 0; k < REPEATS; k++) {
      const s = seeds(7) + k;
      const config = { ...withoutMutation(base), ...FOOD[food], founders: SIDE * 2 };
      const world = new World(config, s, []);
      const groups = [a, b].map((group, i) => pickGenomes(group, SIDE, new Rng(s + 500_000 * i)));
      scatter(world, config, (founder) => groups[founder % 2][founder >> 1]);
      const living = run(world, new Rng(s + 1_000_000), CONTEST);
      if (living.length === 0) return null;
      total += living.filter((o) => o.founder % 2 === 0).length / living.length;
    }
    return total / REPEATS;
  };
  /** How much better the first group does on crumbs than on feasts, against the second. */
  const home = (a: Genome[], b: Genome[]) => {
    const [onCrumbs, onFeasts] = [duel(a, b, 'crumbs'), duel(a, b, 'feasts')];
    return { onCrumbs, onFeasts };
  };
  const past = copies(run(stockedWorld(base, seed), new Rng(seed + 1_000_000), PAST, SETTLED));
  const [crumbs, feasts] = (['crumbs', 'feasts'] as const).map((food, i) => {
    const s = seeds(i + 1);
    const config = { ...base, ...FOOD[food], founders: EACH };
    const world = new World(config, s, []);
    if (past.length) {
      const founders = pickGenomes(past, EACH, new Rng(s));
      scatter(world, config, (founder) => founders[founder]);
    }
    return copies(run(world, new Rng(s + 1_000_000), APART));
  });
  const share = (mixing: Partial<SimConfig>) => {
    const s = seeds(3);
    const zones = [FOOD.crumbs, FOOD.feasts].map((f) => ({ ...f, packetsPerTick: f.packetsPerTick / 2 }));
    const config: SimConfig = { ...base, zones, crossing: CROSSING, ...mixing, founders: EACH };
    const world = new World(config, s, []);
    if (crumbs.length && feasts.length) {
      // Each sister starts in the half with her food; even founders are of the crumbs sister.
      const groups = [crumbs, feasts].map((group, i) => pickGenomes(group, SIDE, new Rng(s + 500_000 * i)));
      for (let founder = 0; founder < EACH;) {
        const cell = world.rng.below(world.food.length);
        if (world.organismAt(cell) || world.zoneOf(cell) !== founder % 2) continue;
        world.place(groups[founder % 2][founder >> 1], cell, config.founderEnergy, founder++);
      }
    }
    /** Mixed births, and how many of them had a partner from the other half. */
    let [mixed, foreign] = [0, 0];
    world.observer = {
      ate: () => {}, attacked: () => {},
      mixed: (parent, partner) => { mixed++; if (world.zoneOf(parent.cell) !== world.zoneOf(partner.cell)) foreign++; },
    };
    const living = run(world, new Rng(s + 1_000_000), TOGETHER);
    const halves = [0, 1].map((zone) => living.filter((o) => world.zoneOf(o.cell) === zone));
    /** Share of each half whose line of mothers goes back to the crumbs sister. */
    const ofCrumbs = halves.map((half) => (half.length ? half.filter((o) => o.founder % 2 === 0).length / half.length : null));
    return { mixed, foreign, living: halves.map((half) => half.length), ofCrumbs, home: home(copies(halves[0]), copies(halves[1])) };
  };
  const result = { seed, before: home(crumbs, feasts), ...Object.fromEntries(Object.entries(ARMS).map(([name, mixing]) => [name, share(mixing)])) };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
