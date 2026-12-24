/** Preregistered analysis: reads runs/008 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Sample } from '../../src/sim/metrics.ts';
import { binomialP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const THRESHOLD = 0.05;

const worlds = Array.from({ length: 80 }, (_, i) => {
  const seed = 5001 + i;
  const { population, samples }: { population: number; samples: Sample[] } =
    JSON.parse(readFileSync(path(`../../runs/008/${seed}.json`), 'utf8'));
  const windows = samples.map((end, w) => {
    const start = w === 0 ? { eaten: 0, stolen: 0 } : samples[w - 1];
    const stolen = end.stolen - start.stolen;
    return stolen / (end.eaten - start.eaten + stolen);
  });
  const first = windows.findIndex((share) => share >= THRESHOLD);
  return { seed, extinct: population === 0, emergedBy: first === -1 ? null : (first + 1) * 20_000, final: windows.at(-1)!, windows };
});
const emerged = worlds.filter((w) => w.emergedBy !== null);
const early = emerged.filter((w) => w.emergedBy! <= 240_000).length;
const summary = {
  extinct: worlds.filter((w) => w.extinct).length, emerged: emerged.length, early, late: emerged.length - early,
  p: binomialP(early, emerged.length), stillThievesAtEnd: emerged.filter((w) => !w.extinct && w.final >= THRESHOLD).length,
};
console.log(JSON.stringify(summary));
for (const { seed, emergedBy, windows } of emerged) {
  console.log(seed, 'by', emergedBy, '|', windows.map((s) => (100 * s).toFixed(1)).join(' '));
}
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds }, null, 1)}\n`);
