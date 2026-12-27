/** Usage: run.ts SEED. Two sisters evolve apart, with no visitors from each other, one now and then or a few; then their hybrids are tested. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { mix } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/067');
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
/** Ticks between visits, and whether the visitor is a copy of someone from the sister or from the same world. */
const ARMS = { alone: { every: 1_000, abroad: false }, rare: { every: 10_000, abroad: true }, often: { every: 1_000, abroad: true } };

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base = loadConfig(path('../baseline.json'));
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
  const live = ({ every, abroad }: { every: number; abroad: boolean }) => {
    const sisters = [1, 2].map((i) => {
      const config = { ...base, founders: EACH };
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
      if (tick % every !== 0 || tick === APART) continue;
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
    return { between: cross(a, b, seeds(3)), within: cross(a, a, seeds(4)), living: [a.length, b.length], fromVisitors };
  };
  const result = Object.fromEntries(Object.entries(ARMS).map(([name, arm]) => [name, live(arm)]));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: cross(past, past, seeds(6)), ...result }));
  renameSync(`${target}.tmp`, target);
}
