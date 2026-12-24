/** Preregistered analysis: reads runs/004, 008 and 009, runs the disarmed assays and writes results.json. */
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
const config = loadConfig(path('../baseline.json'));

function read(experiment: string, seed: number) {
  const { population, samples }: { population: number; samples: Sample[] } =
    JSON.parse(readFileSync(path(`../../runs/${experiment}/${seed}.json`), 'utf8'));
  const ends = samples.filter((s) => s.tick % 20_000 === 0 && s.tick <= 200_000);
  const windows = ends.map((end, w) => {
    const start = w === 0 ? { eaten: 0, stolen: 0 } : ends[w - 1];
    const stolen = end.stolen - start.stolen;
    return stolen / (end.eaten - start.eaten + stolen);
  });
  const first = windows.findIndex((share) => share >= THRESHOLD);
  return { experiment, seed, extinct: population === 0, emergedBy: first === -1 ? null : (first + 1) * 20_000, windows };
}
const range = (from: number, count: number) => Array.from({ length: count }, (_, i) => from + i);
const control = [...range(2001, 40).map((s) => read('004', s)), ...range(5001, 80).map((s) => read('008', s))];
const treated = range(6001, 80).map((s) => read('009', s));
const thieves = (worlds: typeof treated) => worlds.filter((w) => w.emergedBy !== null);

const assays = thieves(treated).filter((w) => !w.extinct && w.windows.at(-1)! >= THRESHOLD).map(({ seed: world }) => {
  const pool = readOrganisms(path(`../../runs/009/${world}-200000.jsonl`)).map((r) => fromHex(r.genome));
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
  return { world, wins };
});

const [t, c] = [thieves(treated).length, thieves(control).length];
const summary = {
  treated: t, treatedWorlds: treated.length, control: c, controlWorlds: control.length,
  p: fisherP(t, treated.length, c, control.length), extinct: treated.filter((w) => w.extinct).length,
  stillThieves: assays.length, adaptive: assays.filter((a) => a.wins >= 15).length,
};
console.log(JSON.stringify(summary));
for (const { seed, emergedBy, windows } of thieves(treated)) {
  console.log(seed, 'by', emergedBy, '|', windows.map((s) => (100 * s).toFixed(1)).join(' '), '| wins', assays.find((a) => a.world === seed)?.wins ?? '-');
}
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, assays, treated }, null, 1)}\n`);
