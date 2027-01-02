/** Preregistered analysis: needs seeds 181001 to 181250 of runs/181; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Sum of the tenths of their young that the living send far away, all the living, and hosts killed so far. */
interface Look { afar: number; hosts: number; killed: number }
const LAST = 3;
const ROUNDS = 20_000;
/** The first game, the one that starts again with the programs left in it, and the one with those of the first start. */
interface Row { seed: number; first: Look[] | null; again: Look[] | null; fresh: Look[] | null }
const rows = Array.from({ length: 250 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/181/${181_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const habit = (looks: Look[] | null) => (looks && looks[LAST].hosts > 0 ? looks[LAST].afar / looks[LAST].hosts : null);
const all = rows.map((r) => ({ first: habit(r.first), again: habit(r.again), fresh: habit(r.fresh) }));
type Ends = { first: number; again: number; fresh: number };
/** Someone is left at the end of the three games. */
const valid = all.filter((e): e is Ends => e.first !== null && e.again !== null && e.fresh !== null);
const correlation = (x: number[], y: number[]) => {
  const [a, b] = [mean(x), mean(y)];
  return mean(x.map((v, i) => (v - a) * (y[i] - b))) / Math.sqrt(mean(x.map((v) => (v - a) ** 2)) * mean(y.map((v) => (v - b) ** 2)));
};
const interval = (draw: (worlds: Ends[]) => number, seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => draw(valid.map(() => valid[rng.below(valid.length)]))).sort((a, b) => a - b);
  return { from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1] };
};
/** Correlation with the first game, and how often pairing the worlds at random gives one as far from zero. */
const related = (kind: 'again' | 'fresh', seed: number) => {
  const of = (worlds: Ends[]) => correlation(worlds.map((e) => e.first), worlds.map((e) => e[kind]));
  const value = of(valid);
  const rng = new Rng(seed);
  const [x, y] = [valid.map((e) => e.first), valid.map((e) => e[kind])];
  let as = 0;
  for (let round = 0; round < ROUNDS; round++) {
    for (let i = y.length - 1; i > 0; i--) { const j = rng.below(i + 1); [y[i], y[j]] = [y[j], y[i]]; }
    if (Math.abs(correlation(x, y)) >= Math.abs(value)) as++;
  }
  return { value, ...interval(of, seed + 100), p: (as + 1) / (ROUNDS + 1) };
};
const nearer = (e: Ends) => Math.abs(e.first - e.fresh) - Math.abs(e.first - e.again);
const side = (kind: 'again' | 'fresh') => valid.filter((e) => e.first > 5 === e[kind] > 5).length;
const summary = {
  valid: valid.length,
  extinct: { first: all.filter((e) => e.first === null).length, again: all.filter((e) => e.first !== null && e.again === null).length, fresh: all.filter((e) => e.first !== null && e.fresh === null).length },
  /** The game with the programs that were left ends where the first did. */
  main1: related('again', 1),
  /** And nearer than one with the programs of the first start. */
  main2: { mean: mean(valid.map(nearer)), ...interval((worlds) => mean(worlds.map(nearer)), 2), p: signFlipP(valid.map(nearer), ROUNDS, new Rng(3)) },
  distance: { again: mean(valid.map((e) => Math.abs(e.first - e.again))), fresh: mean(valid.map((e) => Math.abs(e.first - e.fresh))) },
  /** No prediction. */
  fresh: related('fresh', 4),
  sameSide: { again: side('again'), fresh: side('fresh') },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
