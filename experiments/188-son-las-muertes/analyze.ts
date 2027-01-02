/** Preregistered analysis: needs seeds 188001 to 188200 of runs/188; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Sum of the instructions of the living, sum of the tenths of their young that they send far away, all the living, and hosts killed so far. */
interface Look { length: number; afar: number; hosts: number; killed: number }
const LOOKS = [1_000, 3_000, 8_000, 20_000];
const LAST = 3;
const ROUNDS = 20_000;
/** Parasites that land anywhere, as many deaths at random without them, and neither. */
const KINDS = ['far', 'random', 'healthy'] as const;
type Kind = (typeof KINDS)[number];
interface Row { seed: number; games: Record<Kind, Look[]> | null }
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/188/${188_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const all = rows.flatMap(({ games }) => (games ? [games] : []));
/** Someone is left at the end of the three games. */
const valid = all.filter((g) => KINDS.every((kind) => g[kind][LAST].hosts > 0));
const habit = (looks: Look[], at = LAST) => looks[at].afar / looks[at].hosts;
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const summary = {
  valid: valid.length,
  extinct: Object.fromEntries(KINDS.map((kind) => [kind, all.filter((g) => g[kind][LAST].hosts === 0).length])),
  /** Positive control: the parasites raise how many of the young are sent far away. */
  control: test(valid.map((g) => habit(g.far) - habit(g.healthy)), 1),
  /** They raise it more than as many deaths at random. */
  main1: test(valid.map((g) => habit(g.far) - habit(g.random)), 2),
  /** Which explain less than half of it: they end under the middle of the other two. */
  main2: test(valid.map((g) => (habit(g.far) + habit(g.healthy)) / 2 - habit(g.random)), 3),
  /** No prediction. */
  random: test(valid.map((g) => habit(g.random) - habit(g.healthy)), 4),
  looks: LOOKS.map((tick, at) => ({ tick, ...Object.fromEntries(KINDS.map((kind) => [kind, mean(valid.map((g) => habit(g[kind], at)))])) })),
  hosts: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => g[kind][LAST].hosts))])),
  killed: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => g[kind][LAST].killed))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
