/** Preregistered analysis: needs seeds 71001 to 71240 of runs/071; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Arm { course: (number | null)[]; living: number[]; ofFirst: (number | null)[] }
const ARMS = ['apart', 'same', 'pair', 'neutral', 'known'] as const;
type Name = (typeof ARMS)[number];
type Row = { seed: number } & Record<Name, Arm>;
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [71_981, 12] : [71_001, 240];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/071/${first + i}.json`), 'utf8')));
/** Share of the rare trait at the end. */
const last = (arm: Arm) => arm.course.at(-1)!;
const valid = rows.filter((r) => ARMS.every((a) => last(r[a]) !== null));
/** The rare trait ended up as the majority. */
const spreads = (r: Row, a: Name) => last(r[a]) > 0.5;
/** Worlds where the trait spreads in one version and not in the other; the rest are ties. */
const more = (a: Name, b: Name) => {
  const decided = valid.filter((r) => spreads(r, a) !== spreads(r, b));
  const wins = decided.filter((r) => spreads(r, a)).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
/** Samples of the course, the start included; the first ones are 250 ticks apart. */
const EARLY = 4;
const describe = (a: Name) => ({
  spreads: valid.filter((r) => spreads(r, a)).length,
  gone: valid.filter((r) => last(r[a]) === 0).length,
  mean: valid.reduce((sum, r) => sum + last(r[a]), 0) / valid.length,
  /** Median share after 1,000 and after 2,500 ticks. */
  early: [EARLY, 10].map((i) => median(valid.map((r) => r[a].course[i]!))),
});
const summary = {
  valid: valid.length,
  main1: more('apart', 'neutral'),
  main2: more('apart', 'same'),
  main3: more('pair', 'neutral'),
  secondary: { sameVersusNeutral: more('same', 'neutral'), apartVersusPair: more('apart', 'pair'), knownVersusApart: more('known', 'apart') },
  ...Object.fromEntries(ARMS.map((a) => [a, describe(a)])),
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
