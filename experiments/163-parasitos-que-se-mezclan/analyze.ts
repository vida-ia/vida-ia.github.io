/** Preregistered analysis: needs seeds 163001 to 163120 of runs/163; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; share is the average of the parasites that mix during it. */
interface Look { share: number | null; length: number | null; hosts: number; births: number; parasites: number; killed: number }
/** Births that all hosts mix, in tenths, in the order of the games. */
const DOSES = [0, 3];
const [NEVER, SOME] = [0, 1];
const LAST = 2;
const ROUNDS = 20_000;
interface Row { seed: number; games: Look[][] | null }
const rows = Array.from({ length: 120 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/163/${163_001 + i}.json`), 'utf8')));
/** Without hosts there are no young to inherit a habit. */
const valid = rows.flatMap(({ games }) => (games && games.every((looks) => looks[LAST].hosts > 0 && looks.every((look) => look.share !== null)) ? [games] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const whole = (looks: Look[]) => mean(looks.map((look) => look.share ?? 0));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const summary = {
  valid: valid.length,
  /** As in experiment 160, parasites kill less if the hosts mix. */
  control: above(valid.map((g) => g[NEVER][LAST].killed - g[SOME][LAST].killed)),
  /** With hosts that never mix, the parasites that mix are less than half. */
  main1: above(valid.map((g) => 0.5 - whole(g[NEVER]))),
  /** They are more if the hosts mix. */
  main2: average(valid.map((g) => whole(g[SOME]) - whole(g[NEVER])), 1),
  /** No prediction: with hosts that mix, the share of the parasites that mix against half. */
  some: average(valid.map((g) => whole(g[SOME]) - 0.5), 2),
  doses: DOSES.map((dose, i) => ({
    dose, share: mean(valid.map((g) => whole(g[i]))),
    /** Worlds by tenths of that share. */
    spread: valid.reduce((all, g) => { all[Math.min(9, Math.floor(whole(g[i]) * 10))]++; return all; }, Array<number>(10).fill(0)),
    shares: Array.from({ length: LAST + 1 }, (_, at) => mean(valid.map((g) => g[i][at].share ?? 0))),
    ...Object.fromEntries((['hosts', 'parasites', 'killed'] as const).map((m) => [m, Array.from({ length: LAST + 1 }, (_, at) => median(valid.map((g) => g[i][at][m])))])),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
