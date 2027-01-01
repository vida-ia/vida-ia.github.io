/** Preregistered analysis: needs seeds 167001 to 167160 of runs/167; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks: likeness of the living with the partner they would keep; births and hosts killed since the game began. */
interface Look { alike: number | null; length: number | null; hosts: number; births: number; parasites: number; killed: number }
/** Partner kept of the three met anywhere, in the order of the games. */
const KEEPS = ['first', 'like', 'unlike'];
const [ANY, LIKE, UNLIKE] = [0, 1, 2];
const ROUNDS = 20_000;
const LAST = 2;
interface Row { seed: number; games: Look[][] | null }
const rows = Array.from({ length: 160 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/167/${167_001 + i}.json`), 'utf8')));
/** Without hosts there is nobody to kill. */
const valid = rows.flatMap(({ games }) => (games && games.every((looks) => looks[LAST].hosts > 1) ? [games.map((looks) => looks[LAST])] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** How many times more hosts die in one game than in the other, averaged over worlds as powers of two, so that none weighs more than others. */
const times = (more: number, less: number, seed: number) => {
  const values = valid.map((g) => Math.log2((1 + g[more].killed) / (1 + g[less].killed)));
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { times: 2 ** mean(values), from: 2 ** drawn[Math.floor(ROUNDS * 0.025)], to: 2 ** drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const alike = (g: Look[], kind: number) => g[kind].alike ?? 0;
const summary = {
  valid: valid.length,
  /** The partners kept are indeed more alike, and less alike, than any of the living. */
  controlLike: above(valid.map((g) => alike(g, LIKE) - alike(g, ANY))),
  controlUnlike: above(valid.map((g) => alike(g, ANY) - alike(g, UNLIKE))),
  /** More die if the partner is the most alike of three. */
  main1: times(LIKE, ANY, 1),
  /** And fewer if it is the least alike. */
  main2: times(UNLIKE, ANY, 2),
  keeps: KEEPS.map((keeps, i) => ({ keeps, killed: median(valid.map((g) => g[i].killed)), births: median(valid.map((g) => g[i].births)), alike: mean(valid.map((g) => alike(g, i))) })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
