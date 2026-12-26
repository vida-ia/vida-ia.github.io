/** Preregistered analysis: needs seeds 65001 to 65150 of runs/065; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Pair<T> { plain: T; mixed: T }
interface Case { mixedWins: number | null; plainProgress: number | null; mixedProgress: number | null; living: Pair<number>; sterile: Pair<number | null> }
interface Row { seed: number; control: { one: number | null; other: number | null }; oneVersusOther: number | null; sisters: Case; alone: Case }
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/065/${65_001 + i}.json`), 'utf8')));
const valid = rows.filter((r) => [r.control.one, r.control.other, r.sisters.mixedWins, r.alone.mixedWins].every((v) => v !== null));
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: values.length ? median(values) : null, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
const bothImproved = (r: Row) => r.control.one! > 0.5 && r.control.other! > 0.5;
const both = (measure: (f: keyof Pair<unknown>) => number) => ({ plain: measure('plain'), mixed: measure('mixed') });
const describe = (c: 'sisters' | 'alone') => ({
  mixedWins: above(valid.map((r) => r[c].mixedWins! - 0.5)),
  living: both((f) => median(valid.map((r) => r[c].living[f]))), sterile: both((f) => median(valid.map((r) => r[c].sterile[f]!))),
});
const summary = {
  valid: valid.length,
  control: valid.filter(bothImproved).length,
  main1: above(valid.map((r) => r.sisters.mixedWins! - 0.5)),
  main2: above(valid.map((r) => r.sisters.mixedWins! - r.alone.mixedWins!)),
  secondary: {
    sisters: describe('sisters'), alone: describe('alone'),
    onlyBothImproved: above(valid.filter(bothImproved).map((r) => r.sisters.mixedWins! - 0.5)),
    /** How far one sister swept the other in a direct duel. */
    sisterGap: median(valid.flatMap((r) => (r.oneVersusOther === null ? [] : [Math.abs(r.oneVersusOther - 0.5)]))),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
