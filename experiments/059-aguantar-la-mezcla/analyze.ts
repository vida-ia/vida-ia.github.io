/** Preregistered analysis: needs seeds 55001 to 55090 of runs/059; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Measured { mothers: number; distinct: number; length: number; own: number; strange: number; strangeChanged: number; mutated: number; mutatedMore: number }
interface Row { seed: number; other: number; strangers: number; children: number; plain: Measured; breeders: Measured }
const rows = Array.from({ length: 90 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/059/${55_001 + i}.json`), 'utf8')));
const valid = rows.filter((r) => Math.min(r.strangers, r.plain.mothers, r.breeders.mothers) >= 20);
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
type Key = 'own' | 'strange' | 'mutated' | 'mutatedMore';
const gain = (key: Key) => above(valid.map((r) => (r.breeders[key] - r.plain[key]) / r.children));
const both = (measure: (m: Measured) => number) => ({ plain: median(valid.map((r) => measure(r.plain))), breeders: median(valid.map((r) => measure(r.breeders))) });
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => (r.plain.mutated - r.plain.mutatedMore) / r.children)),
  strange: gain('strange'),
  mutated: gain('mutated'),
  secondary: {
    own: gain('own'),
    fertileChildren: Object.fromEntries((['own', 'strange', 'mutated', 'mutatedMore'] as const).map((key) => [key, both((m) => m[key] / rows[0].children)])),
    length: both((m) => m.length),
    changedByStrangers: both((m) => m.strangeChanged),
    mothers: both((m) => m.mothers),
    // Whether worlds where mixing shortened programs more are also those where it changed what they stand.
    lengthAndStrange: spearman(valid.map((r) => r.breeders.length - r.plain.length), valid.map((r) => r.breeders.strange - r.plain.strange)),
    lengthAndMutated: spearman(valid.map((r) => r.breeders.length - r.plain.length), valid.map((r) => r.breeders.mutated - r.plain.mutated)),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
