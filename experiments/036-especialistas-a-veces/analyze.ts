/** Preregistered analysis: needs seeds 36001 to 36100 of runs/035, both kinds; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface World {
  seed: number; population: [number, number]; theft: number; crossed: number;
  transplant: { crumbs: number; feasts: number; advantage: number; runs: number } | null;
}
const LARGE = 0.3;
const read = (east: string) => Array.from({ length: 100 }, (_, i): World =>
  JSON.parse(readFileSync(path(`../../runs/035/${36_001 + i}-${east}.json`), 'utf8'))).filter((w) => w.transplant);
const [mixed, control] = [read('feasts'), read('crumbs')];
const count = (worlds: World[], test: (t: NonNullable<World['transplant']>) => boolean) => worlds.filter((w) => test(w.transplant!)).length;
const compare = (test: (t: NonNullable<World['transplant']>) => boolean) => {
  const [a, b] = [count(mixed, test), count(control, test)];
  return { mixed: a, control: b, p: fisherP(a, mixed.length, b, control.length) };
};
const summary = {
  worlds: [mixed.length, control.length],
  large: compare((t) => t.advantage >= LARGE), opposite: compare((t) => t.advantage <= -LARGE),
  largeAndBothWinAtHome: compare((t) => t.advantage >= LARGE && t.crumbs > 0.5 && t.feasts < 0.5),
  medianAdvantage: [mixed, control].map((worlds) => median(worlds.map((w) => w.transplant!.advantage))),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, mixed, control })}\n`);
