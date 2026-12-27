/** Preregistered analysis: needs seeds 72001 to 72400 of runs/072; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Arm { course: (number | null)[]; living: number[]; ofFirst: (number | null)[] }
const ARMS = ['both', 'food', 'none', 'neutral'] as const;
type Name = (typeof ARMS)[number];
type Row = { seed: number } & Record<Name, Arm>;
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [72_981, 12] : [72_001, 400];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/072/${first + i}.json`), 'utf8')));
/** Share of the rare trait after 2,500 ticks. */
const last = (arm: Arm) => arm.course.at(-1)!;
const valid = rows.filter((r) => ARMS.every((a) => last(r[a]) !== null));
/** In how many worlds the trait has grown more in one version; ties are left out. The margin matches the least effect, 60 in 100. */
const faster = (a: Name, b: Name) => {
  const decided = valid.map((r) => last(r[a]) - last(r[b])).filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.1) : 1 };
};
const describe = (a: Name) => ({
  median: median(valid.map((r) => last(r[a]))),
  mean: valid.reduce((sum, r) => sum + last(r[a]), 0) / valid.length,
  majority: valid.filter((r) => last(r[a]) > 0.5).length,
  gone: valid.filter((r) => last(r[a]) === 0).length,
});
const summary = {
  valid: valid.length,
  control: faster('none', 'neutral'),
  main1: faster('both', 'food'),
  main2: faster('food', 'none'),
  secondary: { bothVersusNone: faster('both', 'none'), bothVersusNeutral: faster('both', 'neutral'), foodVersusNeutral: faster('food', 'neutral') },
  ...Object.fromEntries(ARMS.map((a) => [a, describe(a)])),
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
