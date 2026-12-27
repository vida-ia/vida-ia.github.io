/** Usage: run.ts SEED. Two sisters evolve apart and, at equal steps, the share of their hybrids that can breed is measured. Skips it if done. */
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
const out = path('../../runs/066');
const target = `${out}/${seed}.json`;
/** Ticks of the common past, and between looks once apart. */
const PAST = 25_000;
const STEP = 10_000;
const LOOKS = 4;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
const PARENTS = 100;
const HYBRIDS = 1_000;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base = loadConfig(path('../baseline.json'));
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
  const lines = (g: Genome) => Array.from({ length: g.length / 3 }, (_, k) => (g[k * 3] % 16) * 65536 + (g[k * 3 + 1] % 8) * 256 + g[k * 3 + 2]);
  /** Share of the shorter program that is found, in order, in the other one. */
  const alike = (p: Genome, q: Genome) => {
    const [x, y] = [lines(p), lines(q)];
    let before = new Array<number>(y.length + 1).fill(0);
    for (const v of x) {
      const row = [0];
      y.forEach((u, j) => row.push(u === v ? before[j] + 1 : Math.max(before[j + 1], row[j])));
      before = row;
    }
    return before[y.length] / Math.min(x.length, y.length);
  };
  /** Hybrids of fertile parents, one of each group, half in each direction. */
  const cross = (a: Genome[], b: Genome[], s: number) => {
    const rng = new Rng(s);
    const [x, y] = [a, b].map((group) => (group.length ? pickGenomes(group, PARENTS, rng).filter(breeds) : []));
    if (x.length === 0 || y.length === 0) return null;
    let fertile = 0;
    let shared = 0;
    for (let i = 0; i < HYBRIDS; i++) {
      const [p, q] = [x[rng.below(x.length)], y[rng.below(y.length)]];
      if (breeds(i % 2 ? mix(p, q, rng) : mix(q, p, rng))) fertile++;
      if (i < 200) shared += alike(p, q) / 200;
    }
    return { fertile: fertile / HYBRIDS, alike: shared };
  };
  const past = advance(stockedWorld(base, seed), new Rng(seed + 1_000_000), PAST, SETTLED);
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  const sisters = [1, 2].map((i) => {
    const config = { ...base, founders: EACH };
    const world = new World(config, seeds(i), []);
    if (past.length) {
      const founders = pickGenomes(past, EACH, new Rng(seeds(i)));
      scatter(world, config, (founder) => founders[founder]);
    }
    return { world, luck: new Rng(seeds(i) + 1_000_000) };
  });
  const looks = [{ ticks: 0, between: cross(past, past, seeds(3)), within: cross(past, past, seeds(4)), living: [past.length, past.length] }];
  for (let k = 1; k <= LOOKS; k++) {
    const [a, b] = sisters.map(({ world, luck }) => advance(world, luck, k * STEP));
    looks.push({ ticks: k * STEP, between: cross(a, b, seeds(3) + k), within: cross(a, a, seeds(4) + k), living: [a.length, b.length] });
  }
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, looks }));
  renameSync(`${target}.tmp`, target);
}
