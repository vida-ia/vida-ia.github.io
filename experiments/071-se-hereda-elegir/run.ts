/** Usage: run.ts SEED. One founder in 20 chooses its partner and the rest do not, and children inherit it from either parent: does choosing spread? Skips it if done. */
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
const out = path('../../runs/071');
const target = `${out}/${seed}.json`;
/** Ticks of the common past and of the time apart. */
const PAST = 25_000;
const APART = 40_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
const SIDE = 600;
/** Same energy per tick, in many small packets or in few big ones. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
type Food = keyof typeof FOOD;
/** Chance that a step or a birth into the other half goes ahead. */
const CROSSING = 0.01;
/** Candidates that a founder meets if it does not choose: one at random. */
const PLAIN = 1;
/**
 * Candidates of the rare founders, and whether both sisters share the world or only the crumbs one, with
 * crumbs everywhere. Half a candidate is one candidate too, so it only marks the neutral version; with none there is no
 * mixing, which is known to win.
 */
const ARMS = {
  apart: { among: 10, sisters: 2 },
  same: { among: 10, sisters: 1 },
  pair: { among: 2, sisters: 2 },
  neutral: { among: 0.5, sisters: 2 },
  known: { among: 0, sisters: 2 },
} as const;
/** One founder in this many has the rare trait, as many in each half of the world. */
const RARE = 20;
/** When the share of the rare trait is written down: often at first, then now and then. */
const SAMPLES = [...Array.from({ length: 10 }, (_, i) => (i + 1) * 250), ...Array.from({ length: 9 }, (_, i) => (i + 2) * 2_500)];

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
  const share = ({ among, sisters }: (typeof ARMS)[keyof typeof ARMS]) => {
    const s = seeds(3);
    const foods = sisters === 2 ? [FOOD.crumbs, FOOD.feasts] : [FOOD.crumbs, FOOD.crumbs];
    const zones = foods.map((f) => ({ ...f, packetsPerTick: f.packetsPerTick / 2 }));
    const config: SimConfig = { ...base, zones, crossing: CROSSING, mixRate: 1, mixAnywhere: true, mixAmong: PLAIN, founders: EACH };
    const world = new World(config, s, []);
    if (crumbs.length && feasts.length) {
      // Each group starts in its half; in both, one founder in 20 has the rare trait.
      const groups = [crumbs, sisters === 2 ? feasts : crumbs].map((group, i) => pickGenomes(group, SIDE, new Rng(s + 500_000 * i)));
      for (let founder = 0; founder < EACH;) {
        const cell = world.rng.below(world.food.length);
        if (world.organismAt(cell) || world.zoneOf(cell) !== founder % 2) continue;
        const organism = world.place(groups[founder % 2][founder >> 1], cell, config.founderEnergy, founder);
        organism.among = (founder >> 1) % RARE === 0 ? among : PLAIN;
        founder++;
      }
    }
    /** Share of the living with the rare trait. */
    const chosen = (living: readonly { among?: number }[]) => (living.length ? living.filter((o) => o.among === among).length / living.length : null);
    const luck = new Rng(s + 1_000_000);
    const course = [chosen(world.organisms())];
    for (const tick of SAMPLES) course.push(chosen(run(world, luck, tick)));
    const living = world.organisms();
    const halves = [0, 1].map((zone) => living.filter((o) => world.zoneOf(o.cell) === zone));
    /** Share of each half whose line of mothers goes back to the group of the first half. */
    const ofFirst = halves.map((half) => (half.length ? half.filter((o) => o.founder % 2 === 0).length / half.length : null));
    return { course, living: halves.map((half) => half.length), ofFirst };
  };
  const result = { seed, ...Object.fromEntries(Object.entries(ARMS).map(([name, arm]) => [name, share(arm)])) };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
