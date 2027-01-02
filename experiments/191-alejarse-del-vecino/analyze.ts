/** Preregistered analysis: needs seeds 191001 to 191200 of runs/191; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Sum of the instructions of the living and of the tenths of their young that they send far away, all the living, and hosts killed so far. */
interface Look { length: number; afar: number; hosts: number; killed: number }
const LOOKS = [1_000, 3_000, 8_000, 20_000];
const LAST = 3;
const ROUNDS = 20_000;
/** All births mixed with anyone or with the nearest one, with parasites and without them; and nobody mixing, with parasites. */
const KINDS = ['anyone', 'nearest', 'healthyAnyone', 'healthyNearest', 'alone'] as const;
type Kind = (typeof KINDS)[number];
interface Row { seed: number; games: Record<Kind, Look[]> | null }
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/191/${191_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const all = rows.flatMap(({ games }) => (games ? [games] : []));
/** Someone is left at the end of the five games. */
const valid = all.filter((g) => KINDS.every((kind) => g[kind][LAST].hosts > 0));
const habit = (looks: Look[], at = LAST) => looks[at].afar / looks[at].hosts;
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const between = (a: Kind, b: Kind, seed: number) => test(valid.map((g) => habit(g[a]) - habit(g[b])), seed);
const summary = {
  valid: valid.length,
  extinct: Object.fromEntries(KINDS.map((kind) => [kind, all.filter((g) => g[kind][LAST].hosts === 0).length])),
  /** Positive control: with parasites, those that never mix send more of their young far away than those that mix with anyone. */
  control: between('alone', 'anyone', 1),
  /** With parasites, those that mix with anyone send more far away than those that mix with the nearest one. */
  main1: between('anyone', 'nearest', 2),
  /** And so they do without parasites. */
  main2: between('healthyAnyone', 'healthyNearest', 3),
  /** No prediction: how much parasites change it with each partner. */
  parasites: { anyone: between('anyone', 'healthyAnyone', 4), nearest: between('nearest', 'healthyNearest', 5) },
  looks: LOOKS.map((tick, at) => ({ tick, ...Object.fromEntries(KINDS.map((kind) => [kind, mean(valid.map((g) => habit(g[kind], at)))])) })),
  killed: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => g[kind][LAST].killed))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
