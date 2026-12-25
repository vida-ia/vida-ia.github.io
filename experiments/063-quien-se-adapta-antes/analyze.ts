/** Preregistered analysis: needs seeds 63001 to 63150 of runs/063; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Pair<T> { plain: T; mixed: T }
interface Row {
  seed: number; survived: Pair<boolean>; adapted: Pair<number | null>; living: Pair<number>; sterile: Pair<number | null>;
  mixedWins: { before: number | null; meeting: number | null };
}
const GIVE_UP = 50_000;
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/063/${63_001 + i}.json`), 'utf8')));
const valid = rows.filter((r) => r.survived.plain && r.survived.mixed && r.mixedWins.before !== null && r.mixedWins.meeting !== null);
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
/** Ticks until it beats its former self; whoever never does counts as the limit. */
const time = (r: Row, f: keyof Pair<unknown>) => r.adapted[f] ?? GIVE_UP;
const both = (measure: (r: Row, f: keyof Pair<unknown>) => number) => ({ plain: median(valid.map((r) => measure(r, 'plain'))), mixed: median(valid.map((r) => measure(r, 'mixed'))) });
const summary = {
  valid: valid.length,
  extinct: { plain: rows.filter((r) => !r.survived.plain).length, mixed: rows.filter((r) => !r.survived.mixed).length },
  adaptedInTime: { plain: valid.filter((r) => r.adapted.plain !== null).length, mixed: valid.filter((r) => r.adapted.mixed !== null).length },
  main1: above(valid.map((r) => r.mixedWins.meeting! - 0.5)),
  main2: above(valid.map((r) => time(r, 'mixed') - time(r, 'plain'))),
  secondary: {
    before: above(valid.map((r) => r.mixedWins.before! - 0.5)),
    time: both(time), sterile: both((r, f) => r.sterile[f]!), living: both((r, f) => r.living[f]),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
