/** Preregistered analysis: needs seeds 58001 to 58090 of runs/058; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Mother = [sterile: number, fertile: number, matched: number | null, changedBySterile: number, changedByFertile: number];
interface Row { seed: number; population: number; working: number; living: number; sterile: number; births?: number; parents?: number; accepted?: number; mothers?: Mother[] }
const rows = Array.from({ length: 90 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/058/${58_001 + i}.json`), 'utf8')));
const matched = (r: Row) => (r.mothers ?? []).filter((m) => m[2] !== null);
const reasons = {
  notStarted: (r: Row) => r.living === 0,
  fewOfOneKind: (r: Row) => Math.min(r.sterile, r.living - r.sterile) < 20,
  testFails: (r: Row) => !r.parents || r.accepted! / r.parents < 0.9,
  fewMatched: (r: Row) => matched(r).length < 100,
};
const valid = rows.filter((r) => !Object.values(reasons).some((bad) => bad(r)));
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const share = (mothers: Mother[], i: number) => mean(mothers.map((m) => m[i] as number));
const summary = {
  valid: valid.length,
  excluded: Object.fromEntries(Object.entries(reasons).map(([name, bad]) => [name, rows.filter(bad).length])),
  accepted: median(rows.filter((r) => r.parents).map((r) => r.accepted! / r.parents!)),
  random: above(valid.map((r) => share(r.mothers!, 0) - share(r.mothers!, 1))),
  matched: above(valid.map((r) => share(matched(r), 0) - share(matched(r), 2))),
  // Post hoc: every world where mothers could be paired, whatever its reason to be excluded.
  postHoc: {
    noBirthsAtTheEnd: rows.filter((r) => r.parents === 0).length,
    random: above(rows.filter((r) => r.mothers).map((r) => share(r.mothers!, 0) - share(r.mothers!, 1))),
    matched: above(rows.filter((r) => matched(r).length > 0).map((r) => share(matched(r), 0) - share(matched(r), 2))),
  },
  secondary: {
    sterileChildren: {
      sterilePartner: median(valid.map((r) => share(r.mothers!, 0))),
      fertilePartner: median(valid.map((r) => share(r.mothers!, 1))),
      sterilePartnerMatched: median(valid.map((r) => share(matched(r), 0))),
      fertilePartnerMatched: median(valid.map((r) => share(matched(r), 2))),
    },
    changed: [3, 4].map((i) => median(valid.map((r) => share(r.mothers!, i)))),
    working: median(rows.map((r) => r.working / r.population)),
    // The same measure as in 057, in new populations and with the new test.
    sterileShare: median(rows.filter((r) => r.living > 0).map((r) => r.sterile / r.living)),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
