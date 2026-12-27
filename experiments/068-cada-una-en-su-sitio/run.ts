/** Usage: run.ts SEED. Two sisters evolve apart with visitors from each other, on the same food or on different food; then their hybrids are tested. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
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
const out = path('../../runs/068');
const target = `${out}/${seed}.json`;
/** Ticks of the common past and of the time apart. */
const PAST = 25_000;
const APART = 40_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
/** Founder number of every visitor, inherited by its descendants. */
const VISITOR = EACH;
const PARENTS = 100;
const HYBRIDS = 1_000;
const VISITS = 1_000;
/** Founders of each side, length and number of the duels that check that each sister does better at home. */
const SIDE = 600;
const CONTEST = 3_000;
const REPEATS = 2;
/** Same energy per tick, in many small packets or in few big ones. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
type Food = keyof typeof FOOD;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const step = (world: World, luck: Rng, calm = 0) => {
    world.step();
    if (world.tick > calm) world.clear(() => luck.chance(ACCIDENT));
  };
  const genomes = (world: World) => world.organisms().map((o) => o.genome.slice());
  const known = new Map<string, boolean>();
  const breeds = (genome: Genome) => {
    const key = Buffer.from(genome).toString('base64');
    if (!known.has(key)) known.set(key, canBreed(genome, base));
    return known.get(key)!;
  };
  /** Share of hybrids that can breed, from fertile parents, one of each group, half in each direction. */
  const cross = (a: Genome[], b: Genome[], s: number) => {
    const rng = new Rng(s);
    const [x, y] = [a, b].map((group) => (group.length ? pickGenomes(group, PARENTS, rng).filter(breeds) : []));
    if (x.length === 0 || y.length === 0) return null;
    let fertile = 0;
    for (let i = 0; i < HYBRIDS; i++) {
      const [p, q] = [x[rng.below(x.length)], y[rng.below(y.length)]];
      if (breeds(i % 2 ? mix(p, q, rng) : mix(q, p, rng))) fertile++;
    }
    return fertile / HYBRIDS;
  };
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  const origin = stockedWorld(base, seed);
  const originLuck = new Rng(seed + 1_000_000);
  while (origin.tick < PAST && origin.organisms().length > 0) step(origin, originLuck, SETTLED);
  const past = genomes(origin);
  const live = (foods: readonly Food[], abroad: boolean) => {
    const sisters = [1, 2].map((i) => {
      const config = { ...base, ...FOOD[foods[i - 1]], founders: EACH };
      const world = new World(config, seeds(i), []);
      if (past.length) {
        const founders = pickGenomes(past, EACH, new Rng(seeds(i)));
        scatter(world, config, (founder) => founders[founder]);
      }
      return { world, luck: new Rng(seeds(i) + 1_000_000) };
    });
    const travel = new Rng(seeds(5));
    for (let tick = 1; tick <= APART; tick++) {
      for (const { world, luck } of sisters) if (world.organisms().length > 0) step(world, luck);
      if (tick % VISITS !== 0 || tick === APART) continue;
      const guests = sisters.map((_, i) => {
        const living = sisters[abroad ? 1 - i : i].world.organisms();
        return living.length ? living[travel.below(living.length)].genome.slice() : null;
      });
      sisters.forEach(({ world }, i) => {
        const guest = guests[i];
        if (!guest) return;
        let cell = travel.below(world.food.length);
        while (world.organismAt(cell)) cell = travel.below(world.food.length);
        world.place(guest, cell, base.founderEnergy, VISITOR);
      });
    }
    const [a, b] = sisters.map(({ world }) => genomes(world));
    /** Share of each world that descends from a visitor; null in an empty world. */
    const fromVisitors = sisters.map(({ world }) => {
      const living = world.organisms();
      return living.length ? living.filter((o) => o.founder === VISITOR).length / living.length : null;
    });
    return { groups: [a, b], between: cross(a, b, seeds(3)), within: cross(a, a, seeds(4)), living: [a.length, b.length], fromVisitors };
  };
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
      const luck = new Rng(s + 1_000_000);
      while (world.tick < CONTEST && world.organisms().length > 0) step(world, luck);
      const living = world.organisms();
      if (living.length === 0) return null;
      total += living.filter((o) => o.founder % 2 === 0).length / living.length;
    }
    return total / REPEATS;
  };
  /** The shared food is crumbs in even seeds and feasts in odd ones. */
  const shared: Food = seed % 2 ? 'feasts' : 'crumbs';
  const arms = { same: live([shared, shared], true), different: live(['crumbs', 'feasts'], true), apart: live(['crumbs', 'feasts'], false) };
  const [crumbs, feasts] = arms.apart.groups;
  /** Share of the crumbs sister on each food, when they never met. */
  const home = { onCrumbs: duel(crumbs, feasts, 'crumbs'), onFeasts: duel(crumbs, feasts, 'feasts') };
  const result = Object.fromEntries(Object.entries(arms).map(([name, { groups: _, ...rest }]) => [name, rest]));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: cross(past, past, seeds(6)), home, ...result }));
  renameSync(`${target}.tmp`, target);
}
