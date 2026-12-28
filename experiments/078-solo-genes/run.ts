/** Usage: run.ts SEED. Two sisters adapted to different food live in two halves that no body can leave, but partners come from both: does choosing the most alike keep them specialists? Skips it if done. */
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
const out = path('../../runs/078');
const target = `${out}/${seed}.json`;
/** Ticks of the common past, of the time apart with one parent, of the time apart mixing at home and of the time in one world. */
const PAST = 25_000;
const APART = 40_000;
const HOME = 20_000;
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
/** No step or birth into the other half goes ahead; only genes cross. */
const CROSSING = 0;
/** No choice, and how many children have one candidate more or one fewer. */
const PLAIN = 1;
const CHANGE = 1 / 20;
/** Every birth mixes with someone from the whole world. The versions differ in the number of candidates each founder brings and in what is done with them. */
const ARMS = {
  /** Partners only from the same half: what the sisters keep when no genes cross. */
  apart: { brings: 'one', mixing: { mixAnywhere: 'zone', mixAmong: undefined } },
  /** Meets as many as it wants but keeps the first one. */
  blind: { brings: 'one', mixing: { amongRate: CHANGE, mixBlind: true } },
  /** Nobody chooses when the sisters meet. */
  late: { brings: 'one', mixing: { amongRate: CHANGE } },
  /** Each keeps the number that evolved at home. */
  ready: { brings: 'own', mixing: { amongRate: CHANGE } },
  /** Ten for everybody, fixed, as in experiment 070. */
  ten: { brings: 'ten', mixing: {} },
} as const;
/** Least advantage at home, on meeting, for the sisters to count as two specialists; the cut used since experiment 035. */
const SPLIT = 0.3;
/** When the numbers of candidates and the partners from the other half are written down. */
const SAMPLES = [1_000, 2_500, 5_000, 10_000, 15_000, TOGETHER];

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
  /** Number of candidates that each genome brings from home. */
  const brought = new Map<Genome, number>();
  const mean = (living: readonly { among?: number }[]) => (living.length ? living.reduce((sum, o) => sum + o.among!, 0) / living.length : null);
  const homes = (['crumbs', 'feasts'] as const).map((food, i) => {
    /** A stretch of time apart, from a sample of those before. */
    const stretch = (from: Genome[], s: number, ticks: number, mixing: Partial<SimConfig>) => {
      const config: SimConfig = { ...base, ...FOOD[food], ...mixing, founders: EACH };
      const world = new World(config, s, []);
      if (from.length) {
        const founders = pickGenomes(from, EACH, new Rng(s));
        scatter(world, config, (founder) => founders[founder]);
        if (mixing.mixRate) for (const o of world.organisms()) o.among = PLAIN;
      }
      return run(world, new Rng(s + 1_000_000), ticks);
    };
    const apart = copies(stretch(past, seeds(i + 1), APART, {}));
    const living = stretch(apart, seeds(i + 4), HOME, { mixRate: 1, mixAnywhere: true, mixAmong: PLAIN, amongRate: CHANGE });
    const genomes = copies(living);
    genomes.forEach((genome, k) => brought.set(genome, living[k].among!));
    return { genomes, among: mean(living) };
  });
  const [crumbs, feasts] = homes.map((h) => h.genomes);
  const share = ({ brings, mixing }: (typeof ARMS)[keyof typeof ARMS]) => {
    const s = seeds(3);
    const zones = [FOOD.crumbs, FOOD.feasts].map((f) => ({ ...f, packetsPerTick: f.packetsPerTick / 2 }));
    const config: SimConfig = { ...base, zones, crossing: CROSSING, mixRate: 1, mixAnywhere: true, mixAmong: PLAIN, ...mixing, founders: EACH };
    const world = new World(config, s, []);
    if (crumbs.length && feasts.length) {
      // Each sister starts in the half with her food; even founders are of the crumbs sister.
      const groups = [crumbs, feasts].map((group, i) => pickGenomes(group, SIDE, new Rng(s + 500_000 * i)));
      for (let founder = 0; founder < EACH;) {
        const cell = world.rng.below(world.food.length);
        if (world.organismAt(cell) || world.zoneOf(cell) !== founder % 2) continue;
        const genome = groups[founder % 2][founder >> 1];
        world.place(genome, cell, config.founderEnergy, founder++);
        world.organismAt(cell)!.among = brings === 'own' ? brought.get(genome)! : brings === 'ten' ? 10 : PLAIN;
      }
    }
    /** Mixed births, and how many of them had a partner from the other half. */
    let [mixed, foreign] = [0, 0];
    world.observer = {
      ate: () => {}, attacked: () => {},
      mixed: (parent, partner) => { mixed++; if (world.zoneOf(parent.cell) !== world.zoneOf(partner.cell)) foreign++; },
    };
    const luck = new Rng(s + 1_000_000);
    const halves = () => [0, 1].map((zone) => world.organisms().filter((o) => world.zoneOf(o.cell) === zone));
    /** Mean number of candidates, living in each half, and mixed births so far with those from the other half. */
    const course = SAMPLES.map((tick) => {
      const living = run(world, luck, tick);
      return { among: mean(living), living: halves().map((half) => half.length), mixed, foreign };
    });
    const [left, right] = halves();
    return { course, home: home(copies(left), copies(right)) };
  };
  const before = home(crumbs, feasts);
  // Without two specialists there is nothing to protect, so the versions are not run.
  const specialists = before.onCrumbs !== null && before.onFeasts !== null && before.onCrumbs - before.onFeasts >= SPLIT;
  const arms = specialists ? Object.fromEntries(Object.entries(ARMS).map(([name, arm]) => [name, share(arm)])) : null;
  const result = { seed, before, brought: homes.map((h) => h.among), arms };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
