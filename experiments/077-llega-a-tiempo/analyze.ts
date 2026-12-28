/** Preregistered analysis: needs seeds 77001 to 77300 of runs/077; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Home { onCrumbs: number | null; onFeasts: number | null }
interface Moment { among: number | null; ofCrumbs: (number | null)[] }
interface Arm { mixed: number; foreign: number; living: number[]; course: Moment[]; home: Home }
const ARMS = ['blind', 'late', 'ready', 'ten'] as const;
type Name = (typeof ARMS)[number];
interface Row { seed: number; before: Home; brought: (number | null)[]; arms: Record<Name, Arm> | null }
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [77_969, 24] : [77_001, 300];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/077/${first + i}.json`), 'utf8')));
/** How much better the first group does on crumbs than on feasts: 1 for two perfect specialists, 0 for none. */
const advantage = (home: Home) => (home.onCrumbs === null || home.onFeasts === null ? null : home.onCrumbs - home.onFeasts);
/** Worlds that got two specialists, and still have someone in both halves at the end of every version. */
const met = rows.flatMap((r) => (r.arms ? [r.arms] : []));
const valid = met.filter((r) => ARMS.every((a) => advantage(r[a].home) !== null));
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
/** Each sister's line of mothers holds most of her half at a sample. */
const bothLines = (arm: Arm, sample: number) => {
  const { ofCrumbs: [left, right] } = arm.course.at(sample)!;
  return left !== null && right !== null && left > 0.5 && right < 0.5;
};
/** Worlds where both lines last in one version and not in the other; the rest are ties. */
const lasts = (a: Name, b: Name) => above(valid.map((r) => Number(bothLines(r[a], -1)) - Number(bothLines(r[b], -1))));
const more = (a: Name, b: Name) => above(valid.map((r) => advantage(r[a].home)! - advantage(r[b].home)!));
const SPLIT = 0.3;
const summary = {
  specialists: met.length,
  valid: valid.length,
  /** Fixed at ten, choosing protects both, as in experiment 070. */
  control: lasts('ten', 'blind'),
  main1: lasts('late', 'blind'),
  main2: lasts('ready', 'late'),
  secondary: {
    lastsReadyVersusTen: lasts('ready', 'ten'), lastsReadyVersusBlind: lasts('ready', 'blind'),
    advantageLateVersusBlind: more('late', 'blind'), advantageReadyVersusLate: more('ready', 'late'), advantageTenVersusBlind: more('ten', 'blind'),
    ...Object.fromEntries(ARMS.map((a) => [a, {
      among: valid[0][a].course.map((_, i) => median(valid.map((r) => r[a].course[i].among!))),
      bothLines: valid[0][a].course.map((_, i) => valid.filter((r) => bothLines(r[a], i)).length),
      advantage: median(valid.map((r) => advantage(r[a].home)!)),
      split: valid.filter((r) => advantage(r[a].home)! >= SPLIT).length,
      foreign: median(valid.map((r) => r[a].foreign / r[a].mixed)),
    }])),
    brought: median(rows.filter((r) => r.arms).map((r) => (r.brought[0]! + r.brought[1]!) / 2)),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
