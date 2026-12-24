/** Preregistered analysis: needs seeds 47001 to 47060 of runs/047; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Duels { doublings: number[]; twoDoublings: number; itself: number; laterAgainstFirst: { full: number; empty: number } }
interface Row { seed: number; ages: { age: number; living: number; length: number }[]; duels: Duels | null }
const rows: Row[] = Array.from({ length: 60 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/047/${47_001 + i}.json`), 'utf8')));
if (rows.some((r) => r.ages[0].age !== 25_000)) throw new Error('some world comes from a quick check');
const valid = rows.flatMap(({ duels, ages }) =>
  duels && [...duels.doublings, duels.twoDoublings, duels.itself, duels.laterAgainstFirst.full, duels.laterAgainstFirst.empty]
    .every((share) => share !== null) ? [{ ages, ...duels }] : []);
/** In how many worlds a value is above its reference; ties are left out. */
const above = (values: number[], reference: number) => {
  const decided = values.filter((v) => v !== reference);
  const wins = decided.filter((v) => v > reference).length;
  return { worlds: decided.length, wins, median: median(values), p: binomialP(wins, decided.length) };
};
const gained = valid.filter(({ laterAgainstFirst: d }) => d.empty <= 0.5 && d.full > 0.5).length;
const lost = valid.filter(({ laterAgainstFirst: d }) => d.empty > 0.5 && d.full <= 0.5).length;
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.itself), 0.5),
  stillImproving: above(valid.map((r) => r.twoDoublings), 0.5),
  slowingDown: above(valid.map((r) => r.doublings[0] - r.doublings[5]), 0),
  fullAgainstEmpty: { gained, lost, p: gained + lost ? binomialP(gained, gained + lost) : 1 },
  full: above(valid.map((r) => r.laterAgainstFirst.full), 0.5),
  empty: above(valid.map((r) => r.laterAgainstFirst.empty), 0.5),
  doublings: [0, 1, 2, 3, 4, 5].map((i) => above(valid.map((r) => r.doublings[i]), 0.5)),
  lengths: [0, 1, 2, 3, 4, 5, 6].map((i) => median(valid.map((r) => r.ages[i].length))),
  living: [0, 1, 2, 3, 4, 5, 6].map((i) => median(valid.map((r) => r.ages[i].living))),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
