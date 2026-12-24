/** Preregistered analysis: needs seeds 40001 to 40050 of runs/040 and the results of 035 and 036; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const json = (relative: string) => JSON.parse(readFileSync(path(relative), 'utf8'));
interface World {
  seed: number; crossed: number; population: [number, number];
  transplant: { crumbs: number; feasts: number; advantage: number; runs: number } | null;
}
const usable = (worlds: World[]) => worlds.filter((w) => w.transplant);
const earlier: { mixed: World[]; control: World[] }[] =
  ['035-zonas-juntas', '036-especialistas-a-veces'].map((name) => json(`../${name}/results.json`));
const open = { feasts: usable(earlier.flatMap((r) => r.mixed)), crumbs: usable(earlier.flatMap((r) => r.control)) };
const large = (worlds: World[]) => worlds.filter((w) => w.transplant!.advantage >= 0.3).length;
const describe = (worlds: World[]) => ({
  worlds: worlds.length, large: large(worlds), opposite: worlds.filter((w) => w.transplant!.advantage <= -0.3).length,
  medianAdvantage: median(worlds.map((w) => w.transplant!.advantage)), medianCrossed: median(worlds.map((w) => w.crossed)),
});
const LEVELS = [0.1, 0.01];
const data = LEVELS.map((level) => {
  const read = (east: string) => usable(Array.from({ length: 50 }, (_, i) => json(`../../runs/040/${40_001 + i}-${east}-${level}.json`)));
  return { level, feasts: read('feasts'), crumbs: read('crumbs') };
});
const summary = {
  open: { feasts: describe(open.feasts), crumbs: describe(open.crumbs) },
  levels: data.map(({ level, feasts, crumbs }) => ({
    level, feasts: describe(feasts), crumbs: describe(crumbs),
    againstOpen: fisherP(large(feasts), feasts.length, large(open.feasts), open.feasts.length),
    againstCrumbs: fisherP(large(feasts), feasts.length, large(crumbs), crumbs.length),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, data })}\n`);
