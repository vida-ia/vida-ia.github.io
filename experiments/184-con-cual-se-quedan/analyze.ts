/** Preregistered analysis: needs seeds 184001 to 184150 of runs/184; writes results.json next to this file. */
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
/** Length that cannot change, that can, that can without parasites, and that can and costs nothing. */
const KINDS = ['fixed', 'paid', 'healthy', 'free'] as const;
type Kind = (typeof KINDS)[number];
interface Row { seed: number; games: Record<Kind, Look[]> | null }
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/184/${184_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const valid = rows.flatMap(({ games }) => (games ? [games] : []));
/** Each one's share of a sum at a look, or what is given if nobody is left. */
const each = (looks: Look[], what: 'length' | 'afar', at: number, gone: number) => (looks[at].hosts > 0 ? looks[at][what] / looks[at].hosts : gone);
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { n: values.length, mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const both = (...kinds: Kind[]) => valid.filter((g) => kinds.every((kind) => g[kind][LAST].hosts > 0));
const summary = {
  valid: valid.length,
  extinct: Object.fromEntries(KINDS.map((kind) => [kind, valid.filter((g) => g[kind][LAST].hosts === 0).length])),
  /** If their length can change, fewer of the young are sent far away. A game with nobody left counts against it. */
  main1: test(valid.map((g) => each(g.fixed, 'afar', LAST, 0) - each(g.paid, 'afar', LAST, 10)), 1),
  /** And programs end longer with local parasites than without. */
  main2: test(both('paid', 'healthy').map((g) => each(g.paid, 'length', LAST, 0) - each(g.healthy, 'length', LAST, 0)), 2),
  /** No prediction: how many they still send far away above those without parasites. */
  rest: test(both('paid', 'healthy').map((g) => each(g.paid, 'afar', LAST, 0) - each(g.healthy, 'afar', LAST, 0)), 3),
  looks: LOOKS.map((tick, at) => ({ tick, ...Object.fromEntries(KINDS.map((kind) => {
    const left = valid.filter((g) => g[kind][at].hosts > 0);
    return [kind, { habit: mean(left.map((g) => each(g[kind], 'afar', at, 0))), length: mean(left.map((g) => each(g[kind], 'length', at, 0))), medianLength: median(left.map((g) => each(g[kind], 'length', at, 0))) }];
  })) })),
  killed: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => g[kind][LAST].killed))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
