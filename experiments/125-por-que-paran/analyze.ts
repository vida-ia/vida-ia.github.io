/** Preregistered analysis: needs seeds 125001 to 125300 of runs/125; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Programs { living: number; length: number; reach: number; kinds: number; alike: number }
interface Contest { share: number; killed: number }
interface Row { seed: number; before: Programs | null; after: Programs | null; fillerBefore: Contest | null; fillerAfter: Contest | null }
type Whole = { [K in keyof Row]: NonNullable<Row[K]> };
/** Shuffles of the permutation test. */
const ROUNDS = 10_000;
/** Programs that grew less than this did not have their spurt. */
const SPURT = 3;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/125/${125_001 + i}.json`), 'utf8')));
/** Worlds where the population lives through the spurt and no contest ends empty. */
const valid = rows.filter((r): r is Whole => r.before !== null && r.after !== null && r.fillerBefore !== null && r.fillerAfter !== null);
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Worlds where the programs with filler end as more than half. */
const filler = (name: 'fillerBefore' | 'fillerAfter', of = valid) => above(of.map((r) => r[name].share - 0.5));
const grew = (r: Whole) => r.after.length - r.before.length;
/** Rank correlation with a two-sided permutation p-value. */
const related = (x: number[], y: number[]) => {
  const rho = spearman(x, y);
  const rng = new Rng(125);
  const shuffled = [...y];
  let extreme = 0;
  for (let round = 0; round < ROUNDS; round++) {
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = rng.below(i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (Math.abs(spearman(x, shuffled)) >= Math.abs(rho) - 1e-12) extreme++;
  }
  return { rho, p: (extreme + 1) / (ROUNDS + 1) };
};
const paysAfter = valid.map((r) => r.fillerAfter.share);
const measures = ['living', 'length', 'reach', 'kinds', 'alike'] as const;
const summary = {
  valid: valid.length,
  control: filler('fillerBefore'),
  main1: filler('fillerAfter'),
  main2: related(valid.map(grew), paysAfter),
  secondary: {
    paysLessAfter: above(valid.map((r) => r.fillerBefore.share - r.fillerAfter.share)),
    noSpurt: filler('fillerAfter', valid.filter((r) => grew(r) < SPURT)),
    spurt: filler('fillerAfter', valid.filter((r) => grew(r) >= SPURT)),
    withLengthAfter: spearman(valid.map((r) => r.after.length), paysAfter),
    withAlikeAfter: spearman(valid.map((r) => r.after.alike), paysAfter),
    shares: { before: median(valid.map((r) => r.fillerBefore.share)), after: median(paysAfter) },
    killed: { before: median(valid.map((r) => r.fillerBefore.killed)), after: median(valid.map((r) => r.fillerAfter.killed)) },
    programs: Object.fromEntries(measures.map((m) => [m, { before: median(valid.map((r) => r.before[m])), after: median(valid.map((r) => r.after[m])) }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
