/** Preregistered analysis: needs the 480 worlds of runs/010; runs the disarmed assays and writes results.json. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { compete, pickGenomes } from '../../src/sim/compete.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Sample } from '../../src/sim/metrics.ts';
import { Rng } from '../../src/sim/rng.ts';
import { disarm } from '../disarm.ts';
import { fisherP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const THRESHOLD = 0.05;
const WORLDS = 240;
const config = loadConfig(path('../baseline.json'));
const range = (from: number, count: number) => Array.from({ length: count }, (_, i) => from + i);

function read(factor: number, seed: number) {
  const data: { factor: number; population: number; samples: Sample[] } =
    JSON.parse(readFileSync(path(`../../runs/010/${seed}.json`), 'utf8'));
  if (data.factor !== factor) throw new Error(`world ${seed} ran with factor ${data.factor}`);
  const windows = data.samples.map((end, w) => {
    const start = w === 0 ? { eaten: 0, stolen: 0 } : data.samples[w - 1];
    const stolen = end.stolen - start.stolen;
    return stolen / (end.eaten - start.eaten + stolen);
  });
  const first = windows.findIndex((share) => share >= THRESHOLD);
  return { factor, seed, extinct: data.population === 0, emergedBy: first === -1 ? null : (first + 1) * 20_000, windows };
}

/** Wins out of 20 for the thieves of a world against disarmed copies of themselves. */
function assay(world: number): number {
  const pool = readOrganisms(path(`../../runs/010/${world}.jsonl`)).map((r) => fromHex(r.genome));
  let wins = 0;
  for (const seed of range(1, 20)) {
    const originals = pickGenomes(pool, 50, new Rng(seed));
    const rivals = originals.map(disarm);
    const swapped = seed % 2 === 0;
    const { a, b } = swapped
      ? compete(config, seed, rivals, originals, 10_000)
      : compete(config, seed, originals, rivals, 10_000);
    if (swapped ? b > a : a > b) wins++;
  }
  return wins;
}

const arms = [[4, 10001], [1, 11001]].map(([factor, from]) => {
  const worlds = range(from, WORLDS).map((seed) => read(factor, seed));
  const thieves = worlds.filter((w) => w.emergedBy !== null)
    .map((w) => ({ ...w, wins: !w.extinct && w.windows.at(-1)! >= THRESHOLD ? assay(w.seed) : null }));
  return {
    factor, worlds, thieves, extinct: worlds.filter((w) => w.extinct).length,
    still: thieves.filter((w) => w.wins !== null).length, adaptive: thieves.filter((w) => w.wins !== null && w.wins >= 15).length,
  };
});
const [fast, normal] = arms;
const summary = {
  arms: arms.map(({ factor, thieves, extinct, still, adaptive }) => ({ factor, thieves: thieves.length, extinct, still, adaptive })),
  worldsPerArm: WORLDS,
  p: fisherP(fast.thieves.length, WORLDS, normal.thieves.length, WORLDS),
  adaptiveP: fisherP(fast.adaptive, WORLDS, normal.adaptive, WORLDS),
};
console.log(JSON.stringify(summary));
for (const { factor, thieves } of arms) {
  for (const { seed, emergedBy, windows, wins } of thieves) {
    console.log(`x${factor}`, seed, 'by', emergedBy, '| final', (100 * windows.at(-1)!).toFixed(1), '| wins', wins ?? '-');
  }
}
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds: arms.flatMap((arm) => arm.worlds), thieves: arms.flatMap((arm) => arm.thieves) })}\n`);
