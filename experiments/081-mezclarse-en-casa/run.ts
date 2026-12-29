/** Usage: run.ts SEED. Two sisters evolve apart on the same food, both with one parent or both mixing at home, and the share of their crossed children that can breed is measured, also with strangers. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { likeness, mix } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/081');
const target = `${out}/${seed}.json`;
/** Ticks of the common past, and when the sisters are looked at once apart. */
const PAST = 25_000;
const LOOKS = [10_000, 20_000, 40_000];
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
const PARENTS = 100;
const HYBRIDS = 300;
/** Both sisters live the same way. */
const ARMS: Record<string, Partial<SimConfig>> = {
  alone: {},
  /** Every child mixes with someone of its own family, whoever it is. */
  mixing: { mixRate: 1, mixAnywhere: true },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000 };
  /** Advances a world to a tick, with accidents after the calm. */
  const advance = (world: World, luck: Rng, until: number, calm = 0) => {
    while (world.tick < until && world.organisms().length > 0) {
      world.step();
      if (world.tick > calm) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms().map((o) => o.genome.slice());
  };
  const known = new Map<string, boolean>();
  const breeds = (genome: Genome) => {
    const key = Buffer.from(genome).toString('base64');
    if (!known.has(key)) known.set(key, canBreed(genome, base));
    return known.get(key)!;
  };
  /** Children of fertile parents, one of each group, half in each direction: share able to breed, and how alike the parents are. */
  const cross = (a: Genome[], b: Genome[], s: number) => {
    const rng = new Rng(s);
    const [x, y] = [a, b].map((group) => (group.length ? pickGenomes(group, PARENTS, rng).filter(breeds) : []));
    if (x.length === 0 || y.length === 0) return null;
    let [fertile, alike] = [0, 0];
    for (let i = 0; i < HYBRIDS; i++) {
      const [p, q] = [x[rng.below(x.length)], y[rng.below(y.length)]];
      if (breeds(i % 2 ? mix(p, q, rng) : mix(q, p, rng))) fertile++;
      alike += likeness(p, q) / HYBRIDS;
    }
    return { fertile: fertile / HYBRIDS, alike };
  };
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  const look = (a: Genome[], b: Genome[], k: number) => ({
    between: cross(a, b, seeds(3) + k), within: [cross(a, a, seeds(4) + k), cross(b, b, seeds(5) + k)], living: [a.length, b.length],
  });
  const past = advance(stockedWorld(base, seed), new Rng(seed + 1_000_000), PAST, SETTLED);
  /** Another line, which only shares the first ancestor with the sisters; always with one parent. */
  const strangers = advance(stockedWorld(base, seeds(6)), new Rng(seeds(6) + 1_000_000), PAST, SETTLED);
  const arms = Object.fromEntries(Object.entries(ARMS).map(([name, mixing]) => {
    // The same founders in both versions.
    const sisters = [1, 2].map((i) => {
      const config = { ...base, ...mixing, founders: EACH };
      const world = new World(config, seeds(i), []);
      if (past.length) {
        const founders = pickGenomes(past, EACH, new Rng(seeds(i)));
        scatter(world, config, (founder) => founders[founder]);
      }
      return { world, luck: new Rng(seeds(i) + 1_000_000) };
    });
    return [name, LOOKS.map((tick, k) => {
      const [a, b] = sisters.map(({ world, luck }) => advance(world, luck, tick));
      return { ...look(a, b, k + 1), strangers: k === LOOKS.length - 1 ? [cross(strangers, a, seeds(7)), cross(strangers, b, seeds(7) + 1)] : null };
    })];
  }));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: look(past, past, 0), arms }));
  renameSync(`${target}.tmp`, target);
}
