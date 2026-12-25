/** Preregistered analysis: needs seeds 61001 to 61090 of runs/061; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Pair<T> { plain: T; mixed: T }
interface Row { seed: number; births: Pair<number>; living: Pair<number>; sterile: Pair<number | null>; duels: { mixedVersusPlain: number | null; control: number | null } }
const rows = Array.from({ length: 90 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/061/${61_001 + i}.json`), 'utf8')));
const valid = rows.filter((r) => r.duels.mixedVersusPlain !== null && r.duels.control !== null);
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const ratio = (r: Row) => r.births.mixed / r.births.plain;
const both = (measure: (r: Row, f: keyof Pair<unknown>) => number) => ({ plain: median(valid.map((r) => measure(r, 'plain'))), mixed: median(valid.map((r) => measure(r, 'mixed'))) });
const summary = {
  valid: valid.length,
  extinct: { plain: rows.filter((r) => r.living.plain === 0).length, mixed: rows.filter((r) => r.living.mixed === 0).length },
  control: above(valid.map((r) => r.duels.control! - 0.5)),
  birthsHold: above(valid.map((r) => ratio(r) - 0.5)),
  mixedWins: above(valid.map((r) => r.duels.mixedVersusPlain! - 0.5)),
  secondary: { birthRatio: median(valid.map(ratio)), sterile: both((r, f) => r.sterile[f]!), living: both((r, f) => r.living[f]) },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
