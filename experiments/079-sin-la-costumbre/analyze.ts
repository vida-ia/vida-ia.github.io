/** Preregistered analysis: needs the worlds of runs/079 printed by seeds.ts; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median, spearman } from '../stats.ts';
import { closedWorlds } from './seeds.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Home { onCrumbs: number | null; onFeasts: number | null }
interface Moment { among: number | null; living: number[]; mixed: number; foreign: number }
interface Arm { course: Moment[]; home: Home }
const ARMS = ['keep', 'stop', 'apart'] as const;
type Name = (typeof ARMS)[number];
interface Row { seed: number; replayed: boolean; before: Home; children: { between: number | null; within: (number | null)[] }; arms: Record<Name, Arm> }
const rows = closedWorlds().map((seed): Row => JSON.parse(readFileSync(path(`../../runs/079/${seed}.json`), 'utf8')));
if (!rows.every((r) => r.replayed)) throw new Error('some world was not compared with experiment 078');
const emptied = (arm: Arm) => arm.course.at(-1)!.living.includes(0);
/** A contest that ended with nobody, with both halves alive, cannot be read. */
const valid = rows.filter((r) => r.children.between !== null && ARMS.every((a) => emptied(r.arms[a]) || (r.arms[a].home.onCrumbs !== null && r.arms[a].home.onFeasts !== null)));
/** How much better the first half does on crumbs than on feasts; 0 if a half is empty, as in experiment 078. */
const advantage = (r: Row, a: Name) => (emptied(r.arms[a]) ? 0 : r.arms[a].home.onCrumbs! - r.arms[a].home.onFeasts!);
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
const more = (a: Name, b: Name) => above(valid.map((r) => advantage(r, a) - advantage(r, b)));
const ROUNDS = 20_000;
/** Rank correlation with a two-sided permutation p-value and an approximate 95 % interval (Fisher's transform, with the usual 1.06 for ranks). */
const correlation = (x: number[], y: number[]) => {
  const rho = spearman(x, y);
  const ranks = (v: number[]) => v.map((a) => v.filter((b) => b < a).length + v.filter((b) => b === a).length / 2);
  const [p, q] = [ranks(x), ranks(y)];
  const product = () => p.reduce((sum, v, i) => sum + (v - x.length / 2) * (q[i] - x.length / 2), 0);
  const observed = Math.abs(product());
  const rng = new Rng(79);
  let extreme = 0;
  for (let round = 0; round < ROUNDS; round++) {
    for (let i = q.length - 1; i > 0; i--) {
      const j = rng.below(i + 1);
      [q[i], q[j]] = [q[j], q[i]];
    }
    if (Math.abs(product()) >= observed - 1e-9) extreme++;
  }
  const half = 1.96 * Math.sqrt(1.06 / (x.length - 3));
  return { worlds: x.length, rho, p: (extreme + 1) / (ROUNDS + 1), interval: [Math.tanh(Math.atanh(rho) - half), Math.tanh(Math.atanh(rho) + half)] };
};
const between = (r: Row) => r.children.between!;
const within = (r: Row) => (r.children.within[0]! + r.children.within[1]!) / 2;
const SPLIT = 0.3;
const foreign = (arm: Arm) => arm.course.at(-1)!.foreign / arm.course.at(-1)!.mixed;
const summary = {
  worlds: rows.length,
  valid: valid.length,
  main1: more('keep', 'stop'),
  /** Fertility of the crossed children against the advantage left without the habit. */
  main2: correlation(valid.map(between), valid.map((r) => advantage(r, 'stop'))),
  secondary: {
    ownVersusCrossed: above(valid.map((r) => within(r) - between(r))),
    crossed: median(valid.map(between)), own: median(valid.map(within)),
    apartVersusKeep: more('apart', 'keep'), apartVersusStop: more('apart', 'stop'),
    ...Object.fromEntries(ARMS.map((a) => [a, {
      advantage: median(valid.map((r) => advantage(r, a))),
      split: valid.filter((r) => advantage(r, a) >= SPLIT).length,
      emptied: valid.filter((r) => emptied(r.arms[a])).length,
      foreign: median(valid.map((r) => foreign(r.arms[a]))),
      living: valid[0].arms[a].course.map((_, i) => median(valid.map((r) => r.arms[a].course[i].living[0] + r.arms[a].course[i].living[1]))),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
