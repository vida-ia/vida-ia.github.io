/** Preregistered analysis: needs the worlds of runs/080 listed by experiment 079; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { closedWorlds } from '../079-sin-la-costumbre/seeds.ts';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Home { onCrumbs: number | null; onFeasts: number | null }
interface Moment { among: number | null; living: number[]; mixed: number; foreign: number }
interface Arm { course: Moment[]; home: Home }
interface Children { between: number | null; within: (number | null)[] }
interface Row { seed: number; replayed: boolean; longer: Moment[]; before: Home | null; children: Children | null; after: Arm | null }
interface Earlier { seed: number; children: Children; arms: { stop: Arm } }
const rows = closedWorlds().map((seed): Row => JSON.parse(readFileSync(path(`../../runs/080/${seed}.json`), 'utf8')));
if (!rows.every((r) => r.replayed)) throw new Error('some world was not compared with experiment 078');
const earlier = new Map((JSON.parse(readFileSync(path('../079-sin-la-costumbre/results.json'), 'utf8')) as { rows: Earlier[] }).rows.map((r) => [r.seed, r]));
const emptied = (arm: Arm) => arm.course.at(-1)!.living.includes(0);
const readable = (arm: Arm) => emptied(arm) || (arm.home.onCrumbs !== null && arm.home.onFeasts !== null);
/** How much better the first half does on crumbs than on feasts; 0 if a half is empty, as in experiment 078. */
const advantage = (arm: Arm) => (emptied(arm) ? 0 : arm.home.onCrumbs! - arm.home.onFeasts!);
const pairs = rows.flatMap(({ seed, longer, before, children, after }) => {
  const soon = earlier.get(seed)!;
  if (!before || !children || !after || children.between === null || !readable(after) || !readable(soon.arms.stop)) return [];
  return [{ soon, longer, before, children, after }];
});
/** In how many worlds a value is above zero; ties are left out. The margin matches the least effect, 70 in 100. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const SPLIT = 0.3;
const summary = {
  worlds: rows.length,
  valid: pairs.length,
  /** Advantage left without the habit: after the longer time against at once. */
  main1: above(pairs.map((p) => advantage(p.after) - advantage(p.soon.arms.stop))),
  /** Fertility of the crossed children: lower after the longer time. */
  main2: above(pairs.map((p) => p.soon.children.between! - p.children.between!)),
  secondary: {
    split: { soon: pairs.filter((p) => advantage(p.soon.arms.stop) >= SPLIT).length, later: pairs.filter((p) => advantage(p.after) >= SPLIT).length },
    advantage: { soon: median(pairs.map((p) => advantage(p.soon.arms.stop))), later: median(pairs.map((p) => advantage(p.after))) },
    emptied: { soon: pairs.filter((p) => emptied(p.soon.arms.stop)).length, later: pairs.filter((p) => emptied(p.after)).length },
    crossed: { soon: median(pairs.map((p) => p.soon.children.between!)), later: median(pairs.map((p) => p.children.between!)), change: median(pairs.map((p) => p.children.between! - p.soon.children.between!)) },
    own: median(pairs.map((p) => (p.children.within[0]! + p.children.within[1]!) / 2)),
    /** Still two specialists after the longer time, before taking the habit away. */
    specialists: pairs.filter((p) => p.before.onCrumbs !== null && p.before.onFeasts !== null && p.before.onCrumbs - p.before.onFeasts >= SPLIT).length,
    foreign: median(pairs.map((p) => p.longer.at(-1)!.foreign / p.longer.at(-1)!.mixed)),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
