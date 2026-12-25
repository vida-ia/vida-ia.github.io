/** Preregistered analysis: needs seeds 60001 to 60090 of runs/060; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Moment { living: number; sterile: number; births: number; accidents: number }
type Future = 'none' | 'few' | 'many';
type Row = { seed: number; at: number[]; working: number } & Partial<Record<Future, Moment[]>>;
type Started = Row & Record<Future, Moment[]>;
const rows = Array.from({ length: 90 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/060/${60_001 + i}.json`), 'utf8')));
const FUTURES: Future[] = ['none', 'few', 'many'];
const LOW = 0.05;
const valid = rows.filter((r): r is Started => FUTURES.every((f) => r[f]?.every((m) => m.living > 0)));
const share = (m: Moment) => m.sterile / m.living;
const final = (r: Started, f: Future) => share(r[f].at(-1)!);
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const each = <T>(measure: (f: Future) => T) => Object.fromEntries(FUTURES.map((f) => [f, measure(f)]));
const summary = {
  valid: valid.length,
  notStarted: rows.filter((r) => !r.none).length,
  extinct: each((f) => rows.filter((r) => r[f]?.at(-1)!.living === 0).length),
  // Without accidents the problem must appear, or there is nothing to cure.
  appears: valid.filter((r) => final(r, 'none') >= LOW).length,
  fewerSterile: above(valid.map((r) => final(r, 'none') - final(r, 'many'))),
  staysLow: above(valid.map((r) => LOW - final(r, 'many'))),
  secondary: {
    fewVersusNone: above(valid.map((r) => final(r, 'none') - final(r, 'few'))),
    sterileShare: each((f) => rows[0].at.map((_, i) => median(valid.map((r) => share(r[f][i]))))),
    births: each((f) => median(valid.map((r) => r[f].at(-1)!.births))),
    living: each((f) => median(valid.map((r) => r[f].at(-1)!.living))),
    // Worlds with hardly any birth in the last stretch.
    stalled: each((f) => valid.filter((r) => r[f].at(-1)!.births - r[f].at(-2)!.births < 2_000).length),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
