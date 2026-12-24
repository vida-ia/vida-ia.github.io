/** Preregistered analysis: needs the chosen worlds of runs/039; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fisherP, median } from '../stats.ts';
import { chosenWorlds } from './worlds.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Row { seed: number; before: number; after: number; crumbs: number; feasts: number; runs: number }
const { split, whole } = chosenWorlds();
const read = (seeds: number[]): Row[] => seeds.map((s) => JSON.parse(readFileSync(path(`../../runs/039/${s}.json`), 'utf8')));
const describe = (rows: Row[]) => ({
  worlds: rows.length, large: rows.filter((r) => r.after >= 0.3).length,
  bothWinAtHome: rows.filter((r) => r.after >= 0.3 && r.crumbs > 0.5 && r.feasts < 0.5).length,
  medianBefore: median(rows.map((r) => r.before)), medianAfter: median(rows.map((r) => r.after)),
});
const [a, b] = [read(split), read(whole)];
const summary = { split: describe(a), whole: describe(b), p: 0 };
summary.p = fisherP(summary.split.large, a.length, summary.whole.large, b.length);
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, split: a, whole: b })}\n`);
