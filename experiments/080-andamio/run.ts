/** Usage: run.ts SEED. Replays a world of experiment 079, gives it much longer with the habit of choosing, and only then takes the habit away. Skips it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { mix } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/080');
const target = `${out}/${seed}.json`;
/** Ticks of the common past, of the time apart with one parent, of the time apart mixing at home and of the time in one world. */
const PAST = 25_000;
const APART = 40_000;
const HOME = 20_000;
const TOGETHER = 25_000;
/** Ticks more before the habit is taken away, and after. */
const LONGER = 40_000;
const AFTER = 10_000;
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
/** Every birth mixes. In experiment 078 each founder brought the number of candidates that evolved at home. */
const CHOOSING: Partial<SimConfig> = { mixRate: 1, mixAnywhere: true, mixAmong: PLAIN, amongRate: CHANGE };
/** Keeps the first one it meets, from either half. */
const STOP: Partial<SimConfig> = { ...CHOOSING, mixBlind: true };

/** When the numbers of candidates and the partners from the other half are written down. */
const SAMPLES = [1_000, 2_500, 5_000, 10_000, 15_000, TOGETHER];
const SAMPLES_LONGER = [10_000, 20_000, 30_000, LONGER];
const SAMPLES_AFTER = [250, 500, 1_000, 2_500, 5_000, AFTER];
const PARENTS = 100;
const HYBRIDS = 300;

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
  /** Both halves in one world that no body can cross, each with founders from its own group. */
  const share = (groups: Genome[][], s: number, mixing: Partial<SimConfig>, samples: readonly number[]) => {
    const zones = [FOOD.crumbs, FOOD.feasts].map((f) => ({ ...f, packetsPerTick: f.packetsPerTick / 2 }));
    const config: SimConfig = { ...base, zones, crossing: CROSSING, ...mixing, founders: EACH };
    const world = new World(config, s, []);
    const founders = groups.map((group, i) => pickGenomes(group, SIDE, new Rng(s + 500_000 * i)));
    for (let founder = 0; founder < EACH;) {
      const cell = world.rng.below(world.food.length);
      if (world.organismAt(cell) || world.zoneOf(cell) !== founder % 2) continue;
      const genome = founders[founder % 2][founder >> 1];
      world.place(genome, cell, config.founderEnergy, founder++);
      world.organismAt(cell)!.among = brought.get(genome)!;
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
    const course = samples.map((tick) => {
      const living = run(world, luck, tick);
      return { among: mean(living), living: halves().map((half) => half.length), mixed, foreign };
    });
    const groupsLeft = halves().map((half) => {
      const genomes = copies(half);
      genomes.forEach((genome, k) => brought.set(genome, half[k].among!));
      return genomes;
    });
    return { course, groups: groupsLeft };
  };
  const together = share([crumbs, feasts], seeds(3), CHOOSING, SAMPLES);
  const report = JSON.parse(readFileSync(path('../078-solo-genes/results.json'), 'utf8')) as { rows: { seed: number; arms: { ready: { course: unknown } } }[] };
  const earlier = report.rows.find((row) => row.seed === seed)?.arms.ready.course;
  if (earlier && JSON.stringify(earlier) !== JSON.stringify(together.course)) throw new Error(`${seed} is not the world of experiment 078`);
  const known = new Map<string, boolean>();
  const breeds = (genome: Genome) => {
    const key = Buffer.from(genome).toString('base64');
    if (!known.has(key)) known.set(key, canBreed(genome, base));
    return known.get(key)!;
  };
  /** Share able to breed among the children of fertile parents, one of each group, half in each direction. */
  const cross = (a: Genome[], b: Genome[], s: number) => {
    const rng = new Rng(s);
    const [x, y] = [a, b].map((group) => pickGenomes(group, PARENTS, rng).filter(breeds));
    if (x.length === 0 || y.length === 0) return null;
    let fertile = 0;
    for (let i = 0; i < HYBRIDS; i++) {
      const [p, q] = [x[rng.below(x.length)], y[rng.below(y.length)]];
      if (breeds(i % 2 ? mix(p, q, rng) : mix(q, p, rng))) fertile++;
    }
    return fertile / HYBRIDS;
  };
  const longer = share(together.groups, seeds(9), CHOOSING, SAMPLES_LONGER);
  const [left, right] = longer.groups;
  const alive = left.length > 0 && right.length > 0;
  // The same seeds as in experiment 079, where the habit was taken away without the longer time.
  const children = alive ? { between: cross(left, right, seeds(8)), within: [cross(left, left, seeds(8) + 1), cross(right, right, seeds(8) + 2)] } : null;
  const stopped = alive ? share(longer.groups, seeds(9), STOP, SAMPLES_AFTER) : null;
  const after = stopped && { course: stopped.course, home: home(stopped.groups[0], stopped.groups[1]) };
  const result = { seed, replayed: earlier !== undefined, longer: longer.course, before: alive ? home(left, right) : null, children, after };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
