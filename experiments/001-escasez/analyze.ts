/** Preregistered analysis: reads runs/001 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Sample } from '../../src/sim/metrics.ts';
import { Rng } from '../../src/sim/rng.ts';
import { bootstrapInterval, median, permutationP, superiority } from '../stats.ts';

interface Run { arm: string; seed: number; ticks: number; population: number; samples: Omit<Sample, 'founderCounts'>[] }

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const FIRST_SEED = { baseline: 2001, scarce: 3001, small: 4001 };
type Arm = keyof typeof FIRST_SEED;

function stolenShare({ samples }: Run): number {
  const at = (tick: number) => {
    const row = samples.find((s) => s.tick === tick);
    if (!row) throw new Error(`missing sample at tick ${tick}`);
    return row;
  };
  const eaten = at(100_000).eaten - at(80_000).eaten;
  const stolen = at(100_000).stolen - at(80_000).stolen;
  return stolen / (eaten + stolen);
}

const worlds = (Object.keys(FIRST_SEED) as Arm[]).flatMap((arm) =>
  Array.from({ length: 40 }, (_, i) => {
    const run: Run = JSON.parse(readFileSync(path(`../../runs/001/${arm}-${FIRST_SEED[arm] + i}.json`), 'utf8'));
    const extinct = run.population === 0;
    return { arm, seed: run.seed, extinct, population: run.population, stolenShare: extinct ? null : stolenShare(run) };
  }));

const shares = (arm: Arm) => worlds.flatMap((w) => (w.arm === arm && w.stolenShare !== null ? [w.stolenShare] : []));
const summary = Object.fromEntries((Object.keys(FIRST_SEED) as Arm[]).map((arm) => {
  const values = shares(arm);
  const populations = worlds.filter((w) => w.arm === arm && !w.extinct).map((w) => w.population);
  return [arm, {
    worlds: values.length, extinct: 40 - values.length, medianPopulation: median(populations),
    medianShare: median(values), minShare: Math.min(...values), maxShare: Math.max(...values),
  }];
}));
const contrast = (a: Arm, b: Arm, seed: number) => ({
  superiority: superiority(shares(a), shares(b)),
  interval95: bootstrapInterval(shares(a), shares(b), 10_000, new Rng(seed)),
  p: permutationP(shares(a), shares(b), 100_000, new Rng(seed)),
});
const contrasts = {
  'scarce vs baseline': contrast('scarce', 'baseline', 1),
  'scarce vs small': contrast('scarce', 'small', 2),
  'small vs baseline (descriptive)': contrast('small', 'baseline', 3),
};
console.log(JSON.stringify({ summary, contrasts }, null, 2));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, contrasts, worlds }, null, 1)}\n`);
