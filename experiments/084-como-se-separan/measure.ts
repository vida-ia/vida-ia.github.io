/** Usage: measure.ts SEED [OUT]. Crosses the sisters kept by grow.ts as they are, with gaps that line their instructions up, and with the same gaps at random. Skips it if done. */
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { fromHex, OP } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { mix } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { align, space } from './spacing.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: measure.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '084'}`);
const target = `${out}/${seed}-crossed.json`;
const HYBRIDS = 300;
/** Attempts at placing the gaps at random without leaving a program unable to breed. */
const TRIES = 20;

if (!existsSync(target)) {
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000 };
  const known = new Map<string, boolean>();
  const breeds = (genome: Genome) => {
    const key = Buffer.from(genome).toString('base64');
    if (!known.has(key)) known.set(key, canBreed(genome, base));
    return known.get(key)!;
  };
  const ops = (genome: Genome) => Array.from({ length: genome.length / 3 }, (_, i) => genome[i * 3] % 16);
  const vital = (genome: Genome) => ops(genome).flatMap((_, i) => {
    const broken = genome.slice();
    broken.set([OP.NOP, 0, 0], i * 3);
    return breeds(broken) ? [] : [i];
  });
  const total = (gaps: number[]) => gaps.reduce((sum, g) => sum + g, 0);
  /** Where each instruction ends up once spaced. */
  const places = (gaps: number[]) => gaps.slice(0, -1).map((_, i) => i + total(gaps.slice(0, i + 1)));
  const { sisters } = JSON.parse(readFileSync(`${out}/${seed}.json`, 'utf8')) as { sisters: string[][] };
  const [a, b] = sisters.map((group) => group.map(fromHex).map((genome) => ({ genome, vital: vital(genome) })));
  type Program = (typeof a)[number];
  const rng = new Rng((seed * 10 + 9) * 10);
  /** The same number of idle instructions, anywhere. */
  const anywhere = (genome: Genome, gaps: number[]): Genome | null => {
    for (let k = 0; k < TRIES; k++) {
      const other: number[] = new Array(gaps.length).fill(0);
      for (let i = total(gaps); i > 0; i--) other[rng.below(other.length)]++;
      const spaced = space(genome, other);
      if (spaced && breeds(spaced)) return spaced;
    }
    return null;
  };
  /** Share of the vital instructions of either program facing the same operation in the other. */
  const facing = (p: Program, q: Program, [x, y]: [number[], number[]], one: Genome, other: Genome) => {
    const [f, g] = [ops(one), ops(other)];
    const [u, v] = [p.vital.map((i) => places(x)[i]), q.vital.map((i) => places(y)[i])];
    const all = u.length + v.length;
    return all ? [...u, ...v].filter((i) => f[i] === g[i]).length / all : 1;
  };
  const pairs = new Map<string, { versions: Record<string, [Genome, Genome]>; gaps: number; facing: number[] } | null>();
  const prepare = (p: Program, q: Program) => {
    const gaps = align(p.genome, q.genome);
    const lined = [space(p.genome, gaps[0]), space(q.genome, gaps[1])];
    const random = [anywhere(p.genome, gaps[0]), anywhere(q.genome, gaps[1])];
    if (![...lined, ...random].every((g) => g !== null && breeds(g))) return null;
    const none: [number[], number[]] = [gaps[0].map(() => 0), gaps[1].map(() => 0)];
    return {
      versions: { intact: [p.genome, q.genome], lined: lined as [Genome, Genome], random: random as [Genome, Genome] } as Record<string, [Genome, Genome]>,
      gaps: total(gaps[0]) + total(gaps[1]),
      facing: [facing(p, q, none, p.genome, q.genome), facing(p, q, gaps, lined[0]!, lined[1]!)],
    };
  };
  const fertile: Record<string, number> = { intact: 0, lined: 0, random: 0 };
  let [crossed, gaps, before, after] = [0, 0, 0, 0];
  for (let i = 0; i < HYBRIDS && a.length > 0 && b.length > 0; i++) {
    const [x, y, block] = [rng.below(a.length), rng.below(b.length), rng.below(2 ** 31)];
    const key = `${x},${y}`;
    if (!pairs.has(key)) pairs.set(key, prepare(a[x], b[y]));
    const pair = pairs.get(key);
    if (!pair) continue;
    crossed++;
    gaps += pair.gaps;
    before += pair.facing[0];
    after += pair.facing[1];
    for (const [name, [one, other]] of Object.entries(pair.versions)) {
      if (breeds(i % 2 ? mix(one, other, new Rng(block)) : mix(other, one, new Rng(block)))) fertile[name]++;
    }
  }
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, programs: [a.length, b.length], drawn: HYBRIDS, crossed, fertile, gaps: gaps / crossed, facing: { intact: before / crossed, lined: after / crossed } }));
  renameSync(`${target}.tmp`, target);
}
