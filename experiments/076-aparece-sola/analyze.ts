/** Preregistered analysis: needs seeds 76001 to 76300 of runs/076; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Arm { course: (number | null)[]; counts: number[]; births: number }
const ARMS = ['free', 'freeBlind', 'paid', 'paidBlind'] as const;
type Name = (typeof ARMS)[number];
type Row = { seed: number; past: number } & Record<Name, Arm>;
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [76_981, 12] : [76_001, 300];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/076/${first + i}.json`), 'utf8')));
/** Mean number of candidates among the living at the end. */
const last = (r: Row, a: Name) => r[a].course.at(-1)!;
const valid = rows.filter((r) => ARMS.every((a) => last(r, a) !== null));
/** In how many worlds the number ends higher in one version; ties are left out. The margin matches the least effect, 60 in 100. */
const more = (a: Name, b: Name) => {
  const decided = valid.map((r) => last(r, a) - last(r, b)).filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.1) : 1 };
};
const total = (counts: number[]) => counts.reduce((sum, n) => sum + n, 0);
/** Share of the living that meets at least so many. */
const atLeast = (r: Row, a: Name, least: number) => total(r[a].counts.slice(least - 1)) / total(r[a].counts);
const summary = {
  valid: valid.length,
  main1: more('free', 'freeBlind'),
  main2: more('paid', 'paidBlind'),
  secondary: {
    freeVersusPaid: more('free', 'paid'),
    blindFreeVersusPaid: more('freeBlind', 'paidBlind'),
    ...Object.fromEntries(ARMS.map((a) => [a, {
      course: valid[0][a].course.map((_, i) => median(valid.map((r) => r[a].course[i]!))),
      /** Worlds where most of the living meet two or more, and five or more. */
      mostChoose: valid.filter((r) => atLeast(r, a, 2) > 0.5).length,
      mostFive: valid.filter((r) => atLeast(r, a, 5) > 0.5).length,
      living: median(valid.map((r) => total(r[a].counts))),
      births: median(valid.map((r) => r[a].births)),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
