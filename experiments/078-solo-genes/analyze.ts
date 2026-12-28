/** Preregistered analysis: needs seeds 78001 to 78240 of runs/078; writes results.json next to this file. "pilot" as argument reads two pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Home { onCrumbs: number | null; onFeasts: number | null }
interface Moment { among: number | null; living: number[]; mixed: number; foreign: number }
interface Arm { course: Moment[]; home: Home }
const ARMS = ['apart', 'blind', 'late', 'ready', 'ten'] as const;
type Name = (typeof ARMS)[number];
interface Row { seed: number; before: Home; brought: (number | null)[]; arms: Record<Name, Arm> | null }
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [77_969, 2] : [78_001, 240];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/078/${first + i}.json`), 'utf8')));
const met = rows.flatMap((r) => (r.arms ? [r.arms] : []));
/** Some half is empty at the end. */
const emptied = (arm: Arm) => arm.course.at(-1)!.living.includes(0);
/** A contest that ended with nobody, with both halves alive, cannot be read. */
const valid = met.filter((r) => ARMS.every((a) => emptied(r[a]) || (r[a].home.onCrumbs !== null && r[a].home.onFeasts !== null)));
/** How much better the first half does on crumbs than on feasts: 1 for two perfect specialists, 0 for none or if a half is empty. */
const advantage = (arm: Arm) => (emptied(arm) ? 0 : arm.home.onCrumbs! - arm.home.onFeasts!);
/** In how many worlds the advantage is higher in one version; ties are left out. */
const more = (a: Name, b: Name) => {
  const decided = valid.map((r) => advantage(r[a]) - advantage(r[b])).filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
const SPLIT = 0.3;
/** Share of partners from the other half in each stretch between samples; about one half when nobody chooses. */
const foreign = (arm: Arm) => arm.course.map((m, i) => {
  const from = arm.course[i - 1] ?? { mixed: 0, foreign: 0 };
  return m.mixed > from.mixed ? (m.foreign - from.foreign) / (m.mixed - from.mixed) : 0;
});
/** With both halves alive, fewer than one partner in 100 comes from the other half in the last stretch. */
const closed = (arm: Arm) => !emptied(arm) && foreign(arm).at(-1)! < 0.01;
const summary = {
  specialists: met.length,
  valid: valid.length,
  /** Genes from the other half undo the specialists when nobody chooses, as in experiment 069. */
  control: more('apart', 'blind'),
  main1: more('late', 'blind'),
  main2: more('ready', 'late'),
  secondary: {
    apartVersusReady: more('apart', 'ready'), apartVersusLate: more('apart', 'late'), tenVersusReady: more('ten', 'ready'), readyVersusBlind: more('ready', 'blind'),
    ...Object.fromEntries(ARMS.map((a) => [a, {
      advantage: median(valid.map((r) => advantage(r[a]))),
      split: valid.filter((r) => advantage(r[a]) >= SPLIT).length,
      emptied: valid.filter((r) => emptied(r[a])).length,
      closed: valid.filter((r) => closed(r[a])).length,
      closedSplit: valid.filter((r) => closed(r[a]) && advantage(r[a]) >= SPLIT).length,
      foreign: valid[0][a].course.map((_, i) => median(valid.map((r) => foreign(r[a])[i]))),
      among: valid[0][a].course.map((_, i) => median(valid.flatMap((r) => r[a].course[i].among ?? []))),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
