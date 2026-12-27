/** Preregistered analysis: needs seeds 70001 to 70150 of runs/070; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Home { onCrumbs: number | null; onFeasts: number | null }
interface Arm { mixed: number; foreign: number; living: number[]; ofCrumbs: (number | null)[]; home: Home }
const ARMS = ['clonal', 'one', 'two', 'ten'] as const;
type Name = (typeof ARMS)[number];
type Row = { seed: number; before: Home } & Record<Name, Arm>;
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [70_981, 12] : [70_001, 150];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/070/${first + i}.json`), 'utf8')));
/** How much better the first group does on crumbs than on feasts: 1 for two perfect specialists, 0 for none. */
const advantage = (home: Home) => (home.onCrumbs === null || home.onFeasts === null ? null : home.onCrumbs - home.onFeasts);
const valid = rows.filter((r) => advantage(r.before) !== null && ARMS.every((a) => advantage(r[a].home) !== null));
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: values.length ? median(values) : null, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
const more = (a: Name, b: Name) => above(valid.map((r) => advantage(r[a].home)! - advantage(r[b].home)!));
/** Each sister's line of mothers still holds most of her half. */
const bothLines = (r: Row, a: Name) => r[a].ofCrumbs[0]! > 0.5 && r[a].ofCrumbs[1]! < 0.5;
/** One line is left in at least 95 % of both halves. */
const oneLine = (r: Row, a: Name) => r[a].ofCrumbs.every((v) => v! >= 0.95) || r[a].ofCrumbs.every((v) => v! <= 0.05);
/** Worlds where both lines last in one version and not in the other; the rest are ties. */
const lasts = (a: Name, b: Name) => above(valid.map((r) => Number(bothLines(r, a)) - Number(bothLines(r, b))));
/** The cut used since experiment 035. */
const SPLIT = 0.3;
const describe = (a: Name) => ({
  advantage: median(valid.map((r) => advantage(r[a].home)!)),
  split: valid.filter((r) => advantage(r[a].home)! >= SPLIT).length,
  reversed: valid.filter((r) => advantage(r[a].home)! <= -SPLIT).length,
  bothLines: valid.filter((r) => bothLines(r, a)).length,
  oneLine: valid.filter((r) => oneLine(r, a)).length,
  /** Of those with one line, the ones that split again. */
  oneLineSplit: valid.filter((r) => oneLine(r, a) && advantage(r[a].home)! >= SPLIT).length,
  /** Share of the mixed births whose partner came from the other half, where both lines last and where they do not. */
  foreign: a === 'clonal' ? null : [true, false].map((both) => {
    const shares = valid.filter((r) => bothLines(r, a) === both).map((r) => r[a].foreign / r[a].mixed);
    return shares.length ? median(shares) : null;
  }),
  living: [0, 1].map((i) => median(valid.map((r) => r[a].living[i]))),
});
const summary = {
  valid: valid.length,
  /** The sisters were specialists before they met. */
  control: above(valid.map((r) => advantage(r.before)!)),
  main1: lasts('ten', 'one'),
  main2: more('ten', 'one'),
  secondary: {
    lastsTwoVersusOne: lasts('two', 'one'), lastsClonalVersusTen: lasts('clonal', 'ten'), lastsClonalVersusOne: lasts('clonal', 'one'),
    twoVersusOne: more('two', 'one'),
    clonalVersusOne: more('clonal', 'one'), clonalVersusTwo: more('clonal', 'two'), clonalVersusTen: more('clonal', 'ten'), tenVersusTwo: more('ten', 'two'),
    ...Object.fromEntries(ARMS.map((a) => [a, describe(a)])),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
