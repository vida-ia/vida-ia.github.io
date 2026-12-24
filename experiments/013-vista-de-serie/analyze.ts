/** Preregistered analysis: needs the 160 worlds of runs/013 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Sample } from '../../src/sim/metrics.ts';
import { fisherP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const THRESHOLD = 0.05;
const WORLDS = 80;

const arms = ([['sighted', 13001], ['plain', 14001]] as const).map(([arm, from]) => {
  const worlds = Array.from({ length: WORLDS }, (_, i) => {
    const data: { arm: string; seed: number; population: number; samples: Sample[] } =
      JSON.parse(readFileSync(path(`../../runs/013/${from + i}.json`), 'utf8'));
    if (data.arm !== arm) throw new Error(`world ${data.seed} ran as ${data.arm}`);
    const windows = data.samples.map((end, w) => {
      const start = w === 0 ? { eaten: 0, stolen: 0 } : data.samples[w - 1];
      const stolen = end.stolen - start.stolen;
      return stolen / (end.eaten - start.eaten + stolen);
    });
    const first = windows.findIndex((share) => share >= THRESHOLD);
    return { arm, seed: data.seed, extinct: data.population === 0, emergedBy: first === -1 ? null : (first + 1) * 20_000, windows };
  });
  const thieves = worlds.filter((w) => w.emergedBy !== null);
  return {
    arm, worlds, thieves: thieves.length, extinct: worlds.filter((w) => w.extinct).length,
    still: thieves.filter((w) => !w.extinct && w.windows.at(-1)! >= THRESHOLD).length,
    byWindow: [1, 2, 3, 4, 5].map((k) => thieves.filter((w) => w.emergedBy === k * 20_000).length),
  };
});
const [sighted, plain] = arms;
const summary = { arms: arms.map(({ worlds, ...rest }) => rest), worldsPerArm: WORLDS, p: fisherP(sighted.thieves, WORLDS, plain.thieves, WORLDS) };
console.log(JSON.stringify(summary));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds: arms.flatMap((a) => a.worlds) }, null, 1)}\n`);
