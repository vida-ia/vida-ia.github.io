/** Preregistered analysis: needs seeds 166001 to 166120 of runs/166; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks: likeness of the living with the nearest one and with any other; births and hosts killed since the game began. */
interface Look { alikeNear: number | null; alikeAny: number | null; length: number | null; hosts: number; births: number; parasites: number; killed: number }
/** Births that all mix, in tenths, and whether the partner is the nearest one, in the order of the games. */
const KINDS = [{ dose: 3, near: false }, { dose: 3, near: true }, { dose: 10, near: false }, { dose: 10, near: true }];
const [SOME, SOME_NEAR, ALL, ALL_NEAR] = [0, 1, 2, 3];
const ROUNDS = 20_000;
const LAST = 2;
interface Row { seed: number; games: Look[][] | null }
const rows = Array.from({ length: 120 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/166/${166_001 + i}.json`), 'utf8')));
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
const summary = {
  valid: valid.length,
  /** As in experiment 160, with partners from anywhere fewer die if all births mix than if three in ten do. */
  control: above(valid.map((g) => g[SOME].killed - g[ALL].killed)),
  /** More die if the partner is the nearest one, mixing three births in ten. */
  main1: times(SOME_NEAR, SOME, 1),
  /** And mixing all. */
  main2: times(ALL_NEAR, ALL, 2),
  /** No prediction: the nearest one is more alike than any other. */
  alike: above(valid.map((g) => (g[SOME_NEAR].alikeNear ?? 0) - (g[SOME_NEAR].alikeAny ?? 0))),
  kinds: KINDS.map((kind, i) => ({
    ...kind, killed: median(valid.map((g) => g[i].killed)), births: median(valid.map((g) => g[i].births)),
    alikeNear: mean(valid.map((g) => g[i].alikeNear ?? 0)), alikeAny: mean(valid.map((g) => g[i].alikeAny ?? 0)),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
