/** Preregistered analysis: needs seeds 171001 to 171170 of runs/171; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks: likeness of the living with the nearest one and with any other; births and hosts killed since the game began. */
interface Look { alikeNear: number | null; alikeAny: number | null; length: number | null; hosts: number; births: number; parasites: number; killed: number }
/** Whether parasites fall anywhere or move one cell at most in a tick, and whether the partner is the nearest one, in the order of the games. */
const KINDS = [{ parasites: 'far', near: false }, { parasites: 'far', near: true }, { parasites: 'local', near: false }, { parasites: 'local', near: true }];
const [FAR, FAR_NEAR, LOCAL, LOCAL_NEAR] = [0, 1, 2, 3];
const ROUNDS = 20_000;
const LAST = 2;
/** The effect of the partner is taken as the same if it changes by less than this, as a power of two: 1.41 times. */
const MARGIN = 0.5;
interface Row { seed: number; games: Look[][] | null }
const rows = Array.from({ length: 170 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/171/${171_001 + i}.json`), 'utf8')));
/** Without hosts there is nobody to kill. */
const valid = rows.flatMap(({ games }) => (games && games.every((looks) => looks[LAST].hosts > 1) ? [games.map((looks) => looks[LAST])] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const ratio = (g: Look[], more: number, less: number) => Math.log2((1 + g[more].killed) / (1 + g[less].killed));
/** Average of a power of two over worlds, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  const [low, high] = [drawn[Math.floor(ROUNDS * 0.025)], drawn[Math.ceil(ROUNDS * 0.975) - 1]];
  return { times: 2 ** mean(values), from: 2 ** low, to: 2 ** high, p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length, within: low > -MARGIN && high < MARGIN };
};
const summary = {
  valid: valid.length,
  /** As in experiment 166, more die with the nearest one if parasites fall anywhere. */
  control: average(valid.map((g) => ratio(g, FAR_NEAR, FAR)), 1),
  /** Also if they move one cell at most. */
  main1: average(valid.map((g) => ratio(g, LOCAL_NEAR, LOCAL)), 2),
  /** And about as many times more: the whole interval is within the margin. */
  main2: average(valid.map((g) => ratio(g, LOCAL_NEAR, LOCAL) - ratio(g, FAR_NEAR, FAR)), 3),
  /** No prediction: local parasites against the others, with partners from anywhere. */
  local: average(valid.map((g) => ratio(g, LOCAL, FAR)), 4),
  kinds: KINDS.map((kind, i) => ({
    ...kind, killed: median(valid.map((g) => g[i].killed)), births: median(valid.map((g) => g[i].births)),
    alikeNear: mean(valid.map((g) => g[i].alikeNear ?? 0)), alikeAny: mean(valid.map((g) => g[i].alikeAny ?? 0)),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
