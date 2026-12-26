/** Usage: run.ts SEED. Two sisters improve apart and then share a world, with one parent or mixing one birth in ten. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/065');
const target = `${out}/${seed}.json`;
/** Ticks of the common past, of the time apart and of the time together. */
const PAST = 25_000;
const APART = 50_000;
const TOGETHER = 25_000;
const SOMETIMES = 0.1;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 3_000;
const REPEATS = 4;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base = loadConfig(path('../baseline.json'));
  const run = (world: World, ticks: number, luckSeed: number, calm = 0) => {
    const luck = new Rng(luckSeed);
    while (world.tick < ticks && world.organisms().length > 0) {
      world.step();
      if (world.tick > calm) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms();
  };
  /** A new world with 600 of each group, which may be the same. */
  const meet = (a: Genome[], b: Genome[], own: SimConfig, s: number) => {
    const config = { ...own, founders: EACH * 2 };
    const world = new World(config, s, []);
    if (a.length === 0 || b.length === 0) return world;
    const groups = [a, b].map((group, i) => pickGenomes(group, EACH, new Rng(s + 500_000 * i)));
    scatter(world, config, (founder) => groups[founder % 2][founder >> 1]);
    return world;
  };
  const genomes = (living: readonly { genome: Genome }[]) => living.map((o) => o.genome.slice());
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  const evolve = (a: Genome[], b: Genome[], ticks: number, mixRate: number, s: number) =>
    genomes(run(meet(a, b, { ...base, mixRate, mixAnywhere: true }, s), ticks, s + 1_000_000));
  /** Mean share of a in four full worlds with accidents, without mutation or mixing; null if some ends empty. */
  const duel = (a: Genome[], b: Genome[]) => {
    let total = 0;
    for (let i = 0; i < REPEATS; i++) {
      const living = run(meet(a, b, withoutMutation(base), seeds(0) + i), CONTEST, seeds(0) + i + 1_000_000);
      if (living.length === 0) return null;
      total += living.filter((o) => o.founder % 2 === 0).length / living.length;
    }
    return total / REPEATS;
  };
  const sterile = (group: Genome[]) => {
    const sample = group.length ? pickGenomes(group, Math.min(200, group.length), new Rng(seed)) : [];
    return sample.length ? sample.filter((g) => !canBreed(g, base)).length / sample.length : null;
  };
  const past = genomes(run(stockedWorld(base, seed), PAST, seed + 1_000_000, SETTLED));
  const [one, other] = [1, 2].map((i) => evolve(past, past, APART, 0, seeds(i)));
  /** What the same founders become with one parent and mixing sometimes. */
  const pair = (a: Genome[], b: Genome[], s: number) => {
    const [plain, mixed] = [evolve(a, b, TOGETHER, 0, s), evolve(a, b, TOGETHER, SOMETIMES, s)];
    return {
      mixedWins: duel(mixed, plain), plainProgress: duel(plain, one), mixedProgress: duel(mixed, one),
      living: { plain: plain.length, mixed: mixed.length }, sterile: { plain: sterile(plain), mixed: sterile(mixed) },
    };
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, control: { one: duel(one, past), other: duel(other, past) }, oneVersusOther: duel(one, other),
    sisters: pair(one, other, seeds(3)), alone: pair(one, one, seeds(4)),
  }));
  renameSync(`${target}.tmp`, target);
}
