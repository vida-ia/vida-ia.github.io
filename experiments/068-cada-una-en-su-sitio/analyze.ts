/** Preregistered analysis: needs seeds 68001 to 68150 of runs/068; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Arm { between: number | null; within: number | null; living: number[]; fromVisitors: (number | null)[] }
const ARMS = ['same', 'different', 'apart'] as const;
type Name = (typeof ARMS)[number];
type Row = { seed: number; start: number | null; home: { onCrumbs: number | null; onFeasts: number | null } } & Record<Name, Arm>;
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [68_981, 12] : [68_001, 150];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/068/${first + i}.json`), 'utf8')));
const valid = rows.filter((r) => r.start !== null && r.home.onCrumbs !== null && r.home.onFeasts !== null && ARMS.every((a) => r[a].between !== null && r[a].within !== null));
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: values.length ? median(values) : null, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
/** Descendants of visitors in the two populations of an arm, from 0 to 2 full populations. */
const visitors = (r: Row, a: Name) => r[a].fromVisitors.reduce<number>((sum, v) => sum + v!, 0);
const better = (a: Name, b: Name, some = valid) => above(some.map((r) => r[a].between! - r[b].between!));
const describe = (a: Name) => ({
  between: median(valid.map((r) => r[a].between!)), within: median(valid.map((r) => r[a].within!)),
  /** Whether hybrids still do worse than the children of one sister. */
  gap: above(valid.map((r) => r[a].within! - r[a].between!)),
  mostlySterile: valid.filter((r) => r[a].between! < 0.5).length,
  living: median(valid.flatMap((r) => r[a].living)),
  /** Populations, in each of the two worlds, that are mostly descendants of visitors. */
  takenOver: [0, 1].map((i) => valid.filter((r) => r[a].fromVisitors[i]! > 0.5).length),
});
const adapted = (r: Row) => r.home.onCrumbs! > r.home.onFeasts!;
const summary = {
  valid: valid.length,
  /** Each sister does better on its own food when they never met. */
  control: above(valid.map((r) => r.home.onCrumbs! - r.home.onFeasts!)),
  main1: above(valid.map((r) => visitors(r, 'same') - visitors(r, 'different'))),
  main2: better('same', 'different'),
  secondary: {
    start: median(valid.map((r) => r.start!)), differentVersusApart: better('different', 'apart'), onlyAdapted: better('same', 'different', valid.filter(adapted)),
    same: describe('same'), different: describe('different'), apart: describe('apart'),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
