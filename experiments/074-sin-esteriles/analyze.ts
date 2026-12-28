/** Preregistered analysis: needs seeds 74001 to 74300 of runs/074; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Arm { shares: (number | null)[]; births: number; partners: number; sterile: number }
const ARMS = ['anyone', 'anyoneMark', 'breeders', 'breedersMark'] as const;
type Name = (typeof ARMS)[number];
type Row = { seed: number; past: number } & Record<Name, Arm>;
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [74_981, 12] : [74_001, 300];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/074/${first + i}.json`), 'utf8')));
const valid = rows.filter((r) => ARMS.every((a) => r[a].partners >= 100 && r[a].shares.every((v) => v !== null)));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** Mean share of the rare trait at the end, over the repeats. */
const spread = (r: Row, a: Name) => mean(r[a].shares as number[]);
const sterile = (r: Row, a: Name) => r[a].sterile / r[a].partners;
/** In how many worlds a value is above zero; ties are left out. The margin matches the least effect, 60 in 100. */
const above = (value: (r: Row) => number) => {
  const decided = valid.map(value).filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.1) : 1 };
};
const more = (a: Name, b: Name) => above((r) => spread(r, a) - spread(r, b));
const summary = {
  valid: valid.length,
  /** Known since experiment 071: with anyone as a partner, the habit beats a mark that does nothing. */
  control: more('anyone', 'anyoneMark'),
  /** The change does what it should: breeders are hardly ever sterile. */
  check: above((r) => sterile(r, 'anyoneMark') - sterile(r, 'breedersMark')),
  main1: more('anyone', 'breeders'),
  main2: more('breeders', 'breedersMark'),
  secondary: {
    /** What the habit wins over its own mark, with anyone and among the breeders. */
    advantage: above((r) => spread(r, 'anyone') - spread(r, 'anyoneMark') - spread(r, 'breeders') + spread(r, 'breedersMark')),
    marks: more('anyoneMark', 'breedersMark'),
    ...Object.fromEntries(ARMS.map((a) => [a, {
      median: median(valid.map((r) => spread(r, a))),
      mean: mean(valid.map((r) => spread(r, a))),
      majority: valid.flatMap((r) => r[a].shares).filter((v) => v! > 0.5).length,
      gone: valid.flatMap((r) => r[a].shares).filter((v) => v === 0).length,
      sterile: median(valid.map((r) => sterile(r, a))),
      births: median(valid.map((r) => r[a].births)),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
