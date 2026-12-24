/** Preregistered analysis: needs the 80 seeds of runs/025 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Outcome = { population: number; marks: { eaten: number; stolen: number }[] };
const worlds: { seed: number; skittish: Outcome; frozen: Outcome }[] = Array.from({ length: 80 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/025/${25001 + i}.json`), 'utf8')));

function theft({ marks }: Outcome, from: number, to: number): number {
  const stolen = marks[to].stolen - marks[from].stolen;
  const gained = marks[to].eaten - marks[from].eaten + stolen;
  if (gained === 0) throw new Error('a world died out');
  return stolen / gained;
}
const pairs = worlds.map((w) => ({ skittish: theft(w.skittish, 0, 6), frozen: theft(w.frozen, 0, 6) }));
const decided = pairs.filter((p) => p.skittish !== p.frozen);
const lower = decided.filter((p) => p.skittish < p.frozen).length;
const windows = (c: 'skittish' | 'frozen') => [0, 1, 2, 3, 4, 5].map((i) => median(worlds.map((w) => theft(w[c], i, i + 1))));
const summary = {
  lower, of: decided.length, p: binomialP(lower, decided.length),
  medianTheft: { skittish: median(pairs.map((p) => p.skittish)), frozen: median(pairs.map((p) => p.frozen)) },
  windows: { skittish: windows('skittish'), frozen: windows('frozen') },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds })}\n`);
