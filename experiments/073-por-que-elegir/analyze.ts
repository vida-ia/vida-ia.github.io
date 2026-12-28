/** Preregistered analysis: needs seeds 73001 to 73300 of runs/073; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Tally { trials: number; fertile: number; alike: number; sterilePartner: number; same: number }
const KINDS = ['random', 'alike', 'randomFertile', 'alikeFertile', 'sterile'] as const;
type Kind = (typeof KINDS)[number];
interface Row { seed: number; past: number; living: number; able: number; spread: (number | null)[]; tally: Record<Kind, Tally> }
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [73_981, 12] : [73_001, 300];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/073/${first + i}.json`), 'utf8')));
/** Enough mothers that can breed, enough trials of every kind and someone alive in every repeat. */
const valid = rows.filter((r) => r.able >= 100 && KINDS.every((k) => r.tally[k].trials >= 100) && r.spread.every((v) => v !== null));
const share = (r: Row, k: Kind, what: Exclude<keyof Tally, 'trials'> = 'fertile') => r.tally[k][what] / r.tally[k].trials;
const gain = (a: Kind, b: Kind) => (r: Row) => share(r, a) - share(r, b);
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const spread = (r: Row) => mean(r.spread as number[]);
/** In how many worlds a value is above zero; ties are left out. */
const above = (value: (r: Row) => number) => {
  const values = valid.map(value);
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.1) : 1 };
};
const ROUNDS = 20_000;
/** Rank correlation with a two-sided permutation p-value and an approximate 95 % interval (Fisher's transform, with the usual 1.06 for ranks). */
const relation = (x: number[], y: number[]) => {
  const rho = spearman(x, y);
  const ranks = (v: number[]) => v.map((a) => v.filter((b) => b < a).length + v.filter((b) => b === a).length / 2);
  const [p, q] = [ranks(x), ranks(y)];
  const product = () => p.reduce((sum, v, i) => sum + (v - x.length / 2) * (q[i] - x.length / 2), 0);
  const observed = Math.abs(product());
  const rng = new Rng(73);
  let extreme = 0;
  for (let round = 0; round < ROUNDS; round++) {
    for (let i = q.length - 1; i > 0; i--) {
      const j = rng.below(i + 1);
      [q[i], q[j]] = [q[j], q[i]];
    }
    if (Math.abs(product()) >= observed - 1e-9) extreme++;
  }
  const half = 1.96 * Math.sqrt(1.06 / (x.length - 3));
  return { rho, p: (extreme + 1) / (ROUNDS + 1), interval: [Math.tanh(Math.atanh(rho) - half), Math.tanh(Math.atanh(rho) + half)] };
};
const total = valid.map(gain('alike', 'random'));
const summary = {
  valid: valid.length,
  /** Known since experiment 058: a sterile partner spoils more children than a fertile one. */
  control: above(gain('randomFertile', 'sterile')),
  main1: above(gain('alikeFertile', 'randomFertile')),
  main2: relation(total, valid.map(spread)),
  secondary: {
    gain: above(gain('alike', 'random')),
    fewerSterilePartners: above((r) => share(r, 'random', 'sterilePartner') - share(r, 'alike', 'sterilePartner')),
    /** The spread against a coin of 5 %, where it starts. */
    grows: above((r) => spread(r) - 0.05),
    /** How well two halves of the repeats agree, which caps what anything can predict. */
    halves: relation(valid.map((r) => r.spread[0]! + r.spread[1]!), valid.map((r) => r.spread[2]! + r.spread[3]!)),
    likenessGain: relation(valid.map((r) => share(r, 'alike', 'alike') - share(r, 'random', 'alike')), valid.map(spread)),
    spread: median(valid.map(spread)),
    ...Object.fromEntries(KINDS.map((k) => [k, { fertile: median(valid.map((r) => share(r, k))), alike: median(valid.map((r) => share(r, k, 'alike'))), sterilePartner: median(valid.map((r) => share(r, k, 'sterilePartner'))), same: median(valid.map((r) => share(r, k, 'same'))) }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
