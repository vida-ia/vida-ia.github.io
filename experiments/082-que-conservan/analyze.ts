/** Preregistered analysis: needs seeds 81001 to 81100 of runs/082 and the results of experiment 081; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Shared { vital: number | null; meaning: number | null; bytes: number | null }
interface Arm { programs: number[]; length: number; vital: number; sisters: Shared; own: Shared[] }
const ARMS = ['alone', 'mixing'] as const;
type Name = (typeof ARMS)[number];
interface Row { seed: number; replayed: boolean; arms: Record<Name, Arm> }
interface Earlier { seed: number; arms: Record<Name, { between: { fertile: number } }[]> }
const rows = Array.from({ length: 100 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/082/${81_001 + i}.json`), 'utf8')));
if (!rows.every((r) => r.replayed)) throw new Error('some world was not compared with experiment 081');
const earlier = new Map((JSON.parse(readFileSync(path('../081-mezclarse-en-casa/results.json'), 'utf8')) as { rows: Earlier[] }).rows.map((r) => [r.seed, r]));
/** At least three fertile programs in each sister. */
const valid = rows.filter((r) => ARMS.every((a) => r.arms[a].programs.every((n) => n >= 3)));
/** Share of the crossed children able to breed, from experiment 081. */
const fertile = (r: Row, a: Name) => earlier.get(r.seed)!.arms[a].at(-1)!.between.fertile;
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const ROUNDS = 20_000;
/** Rank correlation with a two-sided permutation p-value and an approximate 95 % interval (Fisher's transform, with the usual 1.06 for ranks). */
const correlation = (x: number[], y: number[]) => {
  const rho = spearman(x, y);
  const ranks = (v: number[]) => v.map((a) => v.filter((b) => b < a).length + v.filter((b) => b === a).length / 2);
  const [p, q] = [ranks(x), ranks(y)];
  const product = () => p.reduce((sum, v, i) => sum + (v - x.length / 2) * (q[i] - x.length / 2), 0);
  const observed = Math.abs(product());
  const rng = new Rng(82);
  let extreme = 0;
  for (let round = 0; round < ROUNDS; round++) {
    for (let i = q.length - 1; i > 0; i--) {
      const j = rng.below(i + 1);
      [q[i], q[j]] = [q[j], q[i]];
    }
    if (Math.abs(product()) >= observed - 1e-9) extreme++;
  }
  const half = 1.96 * Math.sqrt(1.06 / (x.length - 3));
  return { worlds: x.length, rho, p: (extreme + 1) / (ROUNDS + 1), interval: [Math.tanh(Math.atanh(rho) - half), Math.tanh(Math.atanh(rho) + half)] };
};
const summary = {
  valid: valid.length,
  /** Vital instructions the other sister keeps in the same place. */
  main1: above(valid.map((r) => r.arms.mixing.sisters.vital! - r.arms.alone.sisters.vital!)),
  /** With one parent: vital instructions in common against fertility of the crossed children. */
  main2: correlation(valid.map((r) => r.arms.alone.sisters.vital!), valid.map((r) => fertile(r, 'alone'))),
  secondary: {
    mixingCorrelation: correlation(valid.map((r) => r.arms.mixing.sisters.vital!), valid.map((r) => fertile(r, 'mixing'))),
    bytesCorrelation: correlation(valid.map((r) => r.arms.alone.sisters.bytes!), valid.map((r) => fertile(r, 'alone'))),
    fewerVital: above(valid.map((r) => r.arms.alone.vital - r.arms.mixing.vital)),
    ...Object.fromEntries(ARMS.map((a) => [a, {
      vitalKept: median(valid.map((r) => r.arms[a].sisters.vital!)),
      meaning: median(valid.map((r) => r.arms[a].sisters.meaning!)),
      bytes: median(valid.map((r) => r.arms[a].sisters.bytes!)),
      ownVitalKept: median(valid.map((r) => (r.arms[a].own[0].vital! + r.arms[a].own[1].vital!) / 2)),
      vital: median(valid.map((r) => r.arms[a].vital)),
      length: median(valid.map((r) => r.arms[a].length)),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
