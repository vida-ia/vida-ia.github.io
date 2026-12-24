/** Preregistered analysis: needs seeds 45001 to 45090 of runs/045; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Duels { doublings: (number | null)[]; lastAgainstFirst: number | null; itself: number | null }
interface Row { seed: number; ages: { age: number; living: number; length: number }[]; duels: Duels | null }
const rows: Row[] = Array.from({ length: 90 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/045/${45_001 + i}.json`), 'utf8')));
const valid = rows.flatMap(({ duels, ages }) => {
  if (!duels) return [];
  const { doublings, lastAgainstFirst, itself } = duels;
  return [...doublings, lastAgainstFirst, itself].some((share) => share === null)
    ? [] : [{ ages, doublings: doublings as number[], last: lastAgainstFirst!, itself: itself! }];
});
/** In how many worlds a value is above its reference; ties are left out. */
const above = (values: number[], reference: number) => {
  const decided = values.filter((v) => v !== reference);
  const wins = decided.filter((v) => v > reference).length;
  return { worlds: decided.length, wins, median: median(values), p: binomialP(wins, decided.length) };
};
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.itself), 0.5),
  stillImproving: above(valid.map((r) => r.doublings[3]), 0.5),
  slowingDown: above(valid.map((r) => r.doublings[0] - r.doublings[3]), 0),
  accumulated: above(valid.map((r) => r.last), 0.5),
  doublings: [0, 1, 2, 3].map((i) => above(valid.map((r) => r.doublings[i]), 0.5)),
  lengths: [0, 1, 2, 3, 4].map((i) => median(valid.map((r) => r.ages[i].length))),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
