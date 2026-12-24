/** Preregistered analysis: needs the 50 seeds of runs/024 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Mark = { eaten: number; stolen: number };
type Outcome = { population: number; marks: Mark[]; reaction: { early: number | null; late: number | null } };
type Condition = 'skittish' | 'frozen' | 'skittishHarmless';
const worlds: ({ seed: number } & Record<Condition, Outcome>)[] = Array.from({ length: 50 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/024/${24001 + i}.json`), 'utf8')));

/** Share of the energy gained by theft between two marks, which are 10,000 ticks apart. */
function theft({ marks }: Outcome, from: number, to: number): number {
  const stolen = marks[to].stolen - marks[from].stolen;
  const gained = marks[to].eaten - marks[from].eaten + stolen;
  if (gained === 0) throw new Error('a world died out');
  return stolen / gained;
}
const last = (o: Outcome) => theft(o, 3, 5);
function majority(pairs: [number | null, number | null][]) {
  const decided = pairs.filter((p): p is [number, number] => p[0] !== null && p[1] !== null && p[0] !== p[1]);
  const lower = decided.filter(([a, b]) => a < b).length;
  return { lower, of: decided.length, p: binomialP(lower, decided.length) };
}
const describe = (c: Condition) => ({
  theftByWindow: [0, 1, 2, 3, 4].map((i) => median(worlds.map((w) => theft(w[c], i, i + 1)))),
  finalTheft: median(worlds.map((w) => last(w[c]))),
  almostNone: worlds.filter((w) => last(w[c]) < 0.01).length,
  reactionEarly: median(worlds.flatMap((w) => w[c].reaction.early ?? [])),
  reactionLate: median(worlds.flatMap((w) => w[c].reaction.late ?? [])),
});
const conditions = { skittish: describe('skittish'), frozen: describe('frozen'), skittishHarmless: describe('skittishHarmless') };
const summary = {
  skittishLessTheft: majority(worlds.map((w) => [last(w.skittish), last(w.frozen)])),
  almostNoneFisher: fisherP(conditions.skittish.almostNone, 50, conditions.frozen.almostNone, 50),
  reactionFades: majority(worlds.map((w) => [w.skittish.reaction.late, w.skittish.reaction.early])),
  reactionLowerThanHarmless: majority(worlds.map((w) => [w.skittish.reaction.late, w.skittishHarmless.reaction.late])),
  conditions,
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds })}\n`);
