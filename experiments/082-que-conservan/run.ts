/** Usage: run.ts SEED. Replays the sisters of experiment 081 and looks for the instructions they cannot breed without, and how many of them the other sister keeps in the same place. Skips it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { disassemble, OP } from '../../src/sim/genome.ts';
import { likeness } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/082');
const target = `${out}/${seed}.json`;
/** Ticks of the common past, and when the sisters are looked at once apart. */
const PAST = 25_000;
const LOOKS = [10_000, 20_000, 40_000];
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
/** Fertile programs looked at in each sister. */
const PROGRAMS = 6;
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
  /** What each instruction does, whatever its idle bits say. */
  const meaning = (genome: Genome) => disassemble(genome).split('\n').map((line) => line.slice(line.indexOf(' ') + 1));
  /** Places whose instruction, turned into one that does nothing, leaves the program unable to breed. */
  const vital = (genome: Genome) => Array.from({ length: genome.length / 3 }, (_, i) => i).filter((i) => {
    const broken = genome.slice();
    broken.set([OP.NOP, 0, 0], i * 3);
    return !breeds(broken);
  });
  const read = (group: Genome[], s: number) => {
    const fertile = pickGenomes(group, Math.min(group.length, PROGRAMS * 10), new Rng(s)).filter(breeds).slice(0, PROGRAMS);
    return fertile.map((genome) => ({ genome, does: meaning(genome), vital: vital(genome) }));
  };
  type Program = ReturnType<typeof read>[number];
  const mean = (values: number[]) => (values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null);
  /** Over all the pairs: vital instructions that do the same in the same place of the other, all that do, and those with the same bytes. */
  const compare = (a: Program[], b: Program[]) => {
    const pairs = a.flatMap((p) => b.filter((q) => q !== p).map((q) => [p, q] as const));
    const kept = (p: Program, q: Program) => (p.vital.length ? p.vital.filter((i) => p.does[i] === q.does[i]).length / p.vital.length : 1);
    return {
      vital: mean(pairs.map(([p, q]) => (kept(p, q) + kept(q, p)) / 2)),
      meaning: mean(pairs.map(([p, q]) => p.does.filter((d, i) => d === q.does[i]).length / Math.max(p.does.length, q.does.length))),
      bytes: mean(pairs.map(([p, q]) => likeness(p.genome, q.genome))),
    };
  };
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  const past = advance(stockedWorld(base, seed), new Rng(seed + 1_000_000), PAST, SETTLED);
  const report = JSON.parse(readFileSync(path('../081-mezclarse-en-casa/results.json'), 'utf8')) as { rows: { seed: number; arms: Record<string, { living: number[] }[]> }[] };
  const earlier = report.rows.find((row) => row.seed === seed);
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
    const looks = LOOKS.map((tick) => sisters.map(({ world, luck }) => advance(world, luck, tick)));
    const living = looks.map((groups) => groups.map((group) => group.length));
    if (earlier && JSON.stringify(living) !== JSON.stringify(earlier.arms[name].map((l) => l.living))) throw new Error(`${seed} is not the world of experiment 081`);
    const [a, b] = looks.at(-1)!.map((group, i) => read(group, seeds(8) + i));
    const size = (key: (p: Program) => number) => mean([...a, ...b].map(key));
    return [name, { programs: [a.length, b.length], length: size((p) => p.does.length), vital: size((p) => p.vital.length), sisters: compare(a, b), own: [compare(a, a), compare(b, b)] }];
  }));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, replayed: earlier !== undefined, arms }));
  renameSync(`${target}.tmp`, target);
}
