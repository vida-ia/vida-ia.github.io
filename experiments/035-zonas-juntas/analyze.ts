/** Preregistered analysis: needs seeds 35001 to 35080 of runs/035, both kinds, and the results of 034; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, bootstrapInterval, median, permutationP, spearman, superiority } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface World {
  seed: number; east: string; population: [number, number]; theft: number; crossed: number;
  transplant: { crumbs: number; feasts: number; advantage: number; runs: number } | null;
}
const ROUNDS = 10_000;
const read = (east: string): World[] =>
  Array.from({ length: 80 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/035/${35_001 + i}-${east}.json`), 'utf8')));
const [mixed, control] = [read('feasts'), read('crumbs')];
const advantages = (worlds: World[]) => worlds.flatMap((w) => (w.transplant ? [w.transplant.advantage] : []));
const describe = (worlds: World[]) => {
  const values = advantages(worlds);
  const decided = values.filter((v) => v !== 0);
  const positive = decided.filter((v) => v > 0).length;
  return {
    worlds: values.length, positive, decided: decided.length, p: binomialP(positive, decided.length),
    medianAdvantage: median(values), above03: values.filter((v) => v >= 0.3).length,
    bothWinAtHome: worlds.filter((w) => w.transplant && w.transplant.crumbs > 0.5 && w.transplant.feasts < 0.5).length,
    medianCrossed: median(worlds.map((w) => w.crossed)),
    medianPopulation: [0, 1].map((zone) => median(worlds.map((w) => w.population[zone]))),
  };
};

const [a, b] = [advantages(mixed), advantages(control)];
const usable = mixed.filter((w) => w.transplant);
const crossing = usable.map((w) => w.crossed);
const rho = spearman(crossing, a);
const rng = new Rng(35);
let extreme = 0;
for (let round = 0; round < ROUNDS; round++) {
  const shuffled = a.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = rng.below(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (Math.abs(spearman(crossing, shuffled)) >= Math.abs(rho) - 1e-12) extreme++;
}
const apart: { summary: { different: { medianAdvantage: number } } } =
  JSON.parse(readFileSync(path('../034-migajas-y-banquetes/results.json'), 'utf8'));
const summary = {
  mixed: describe(mixed), control: describe(control),
  superiority: superiority(a, b), interval: bootstrapInterval(a, b, 2_000, rng), p: permutationP(a, b, ROUNDS, rng),
  crossingAgainstAdvantage: { rho, p: (extreme + 1) / (ROUNDS + 1) },
  medianAdvantageApart: apart.summary.different.medianAdvantage,
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, mixed, control })}\n`);
