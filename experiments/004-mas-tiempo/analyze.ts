/** Preregistered analysis: reads runs/004 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Sample } from '../../src/sim/metrics.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const THRESHOLD = 0.05;

const worlds = Array.from({ length: 40 }, (_, i) => {
  const seed = 2001 + i;
  const { ticks, population, samples }: { ticks: number; population: number; samples: Sample[] } =
    JSON.parse(readFileSync(path(`../../runs/004/${seed}.json`), 'utf8'));
  const at = new Map(samples.map((s) => [s.tick, s]));
  // Theft share in consecutive 20,000-tick windows; 0 once extinct.
  const windows = Array.from({ length: 25 }, (_, w) => {
    const end = at.get((w + 1) * 20_000);
    const start = w === 0 ? { eaten: 0, stolen: 0 } : at.get(w * 20_000);
    if (!end || !start) return 0;
    const stolen = end.stolen - start.stolen;
    return stolen / (end.eaten - start.eaten + stolen);
  });
  return { seed, ticks, population, windows };
});

const thief = (w: number) => worlds.filter(({ windows }) => windows[w] >= THRESHOLD).length;
const before = 4; // 80,000 to 100,000
const last = 24; // 480,000 to 500,000
const gained = worlds.filter(({ windows: w }) => w[before] < THRESHOLD && w[last] >= THRESHOLD).length;
const lost = worlds.filter(({ windows: w }) => w[before] >= THRESHOLD && w[last] < THRESHOLD).length;
const ever = worlds.filter(({ windows }) => windows.some((share) => share >= THRESHOLD)).length;
const summary = {
  extinct: worlds.filter((w) => w.population === 0).length,
  thievesAt100k: thief(before), thievesAt500k: thief(last), gained, lost, p: binomialP(gained, gained + lost), ever,
  thievesByWindow: Array.from({ length: 25 }, (_, w) => thief(w)),
  medianShareByWindow: Array.from({ length: 25 }, (_, w) => Number(median(worlds.map((x) => x.windows[w])).toFixed(5))),
};
console.log(JSON.stringify(summary));
for (const { seed, windows } of worlds.filter((w) => w.windows.some((s) => s >= THRESHOLD))) {
  console.log(seed, windows.map((s) => (100 * s).toFixed(1)).join(' '));
}
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds }, null, 1)}\n`);
