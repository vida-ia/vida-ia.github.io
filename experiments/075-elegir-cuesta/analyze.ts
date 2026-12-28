/** Preregistered analysis: needs seeds 75001 to 75350 of runs/075; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Arm { shares: (number | null)[]; held: number | null }
const ARMS = ['free', 'three', 'five', 'nine', 'mark'] as const;
type Name = (typeof ARMS)[number];
type Row = { seed: number; past: number } & Record<Name, Arm>;
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [75_981, 12] : [75_001, 350];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/075/${first + i}.json`), 'utf8')));
const valid = rows.filter((r) => ARMS.every((a) => r[a].shares.every((v) => v !== null)));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** Mean share of the rare trait at the end, over the repeats. */
const spread = (r: Row, a: Name) => mean(r[a].shares as number[]);
/** In how many worlds the trait ends higher in one version; ties are left out. The margin matches the least effect, 60 in 100. */
const more = (a: Name, b: Name) => {
  const decided = valid.map((r) => spread(r, a) - spread(r, b)).filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.1) : 1 };
};
const summary = {
  valid: valid.length,
  /** Known since experiment 071: when it is free, the habit beats a mark that does nothing. */
  control: more('free', 'mark'),
  main1: more('free', 'three'),
  main2: more('three', 'mark'),
  main3: more('mark', 'nine'),
  secondary: {
    fiveVersusMark: more('five', 'mark'),
    ...Object.fromEntries(ARMS.map((a) => [a, {
      median: median(valid.map((r) => spread(r, a))),
      mean: mean(valid.map((r) => spread(r, a))),
      majority: valid.flatMap((r) => r[a].shares).filter((v) => v! > 0.5).length,
      gone: valid.flatMap((r) => r[a].shares).filter((v) => v === 0).length,
      held: median(valid.map((r) => r[a].held!)),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
