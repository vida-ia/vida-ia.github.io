/** Preregistered analysis: needs seeds 170001 to 170300 of runs/170; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half with the first habit, all the living, and hosts killed so far. */
interface Look { even: number; hosts: number; killed: number }
const LOOKS = [1_000, 3_000, 8_000];
const ROUNDS = 20_000;
/** Last look of the games with a single habit. */
const LAST = 3;
/** All avoid those almost the same, all keep the first one, and both habits share the world. */
interface Games { strangers: Look[]; blind: Look[]; shared: Look[][] }
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/170/${170_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const living = (games: Games, at: number) => games.shared.filter((looks) => looks[at].hosts > 0);
const share = (games: Games, at: number) => mean(living(games, at).map((looks) => looks[at].even / looks[at].hosts));
/** Someone is left at the end with each habit alone, and at the first look in some of the shared games. */
const valid = rows.flatMap(({ games }) => (games && games.strangers[LAST].hosts > 0 && games.blind[LAST].hosts > 0 && living(games, 0).length > 0 ? [games] : []));
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const deaths = average(valid.map((g) => Math.log2((1 + g.strangers[LAST].killed) / (1 + g.blind[LAST].killed))), 1);
const summary = {
  valid: valid.length,
  /** Fewer die if all avoid those almost the same. */
  main1: { ...deaths, times: 2 ** deaths.mean, timesFrom: 2 ** deaths.from, timesTo: 2 ** deaths.to },
  /** And those that do are more than half at 1,000 ticks when both habits share the world. */
  main2: average(valid.map((g) => share(g, 0) - 0.5), 2),
  killed: { strangers: median(valid.map((g) => g.strangers[LAST].killed)), blind: median(valid.map((g) => g.blind[LAST].killed)) },
  /** No prediction: the same later. */
  looks: LOOKS.map((tick, at) => {
    const left = valid.filter((g) => living(g, at).length > 0);
    return { tick, worlds: left.length, ...average(left.map((g) => share(g, at) - 0.5), 3 + at) };
  }),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
