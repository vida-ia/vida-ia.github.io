/** Preregistered analysis: needs seeds 165001 to 165150 of runs/165; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; dose is the average share of births that the living mix during it. */
interface Look { dose: number | null; each: number[]; length: number | null; hosts: number; parasites: number; killed: number }
/** Partners are any of the living or the nearest one, with parasites or free of them. */
const KINDS = ['any', 'near', 'anyFree', 'nearFree'] as const;
type Games = Record<(typeof KINDS)[number], Look[]>;
const ROUNDS = 20_000;
/** The last stretch; the end is the average of the last two. */
const LAST = 3;
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/165/${165_001 + i}.json`), 'utf8')));
/** Without hosts there is nothing to measure. */
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => games[kind][LAST].hosts > 0 && games[kind].every((look) => look.dose !== null)) ? [games] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const ending = (looks: Look[]) => ((looks[LAST].dose ?? 0) + (looks[LAST - 1].dose ?? 0)) / 2;
const killed = (looks: Look[]) => looks.reduce((sum, look) => sum + look.killed, 0);
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const wins = valid.filter((g) => ending(g.any) > ending(g.anyFree)).length;
/** Deaths are compared as how many times more, so that no world weighs more than others. */
const deaths = average(valid.map((g) => Math.log2((1 + killed(g.near)) / (1 + killed(g.any)))), 2);
const summary = {
  valid: valid.length,
  /** As in experiments 158 and 164, with partners from anywhere they mix more if there are parasites. */
  control: { worlds: valid.length, wins, p: binomialP(wins, valid.length) },
  /** With parasites, they mix more if the partner is the nearest one. */
  main1: average(valid.map((g) => ending(g.near) - ending(g.any)), 1),
  /** And parasites kill more of them in the whole game. */
  main2: { ...deaths, times: 2 ** deaths.mean, timesFrom: 2 ** deaths.from, timesTo: 2 ** deaths.to },
  /** No prediction: the same difference in the dose without parasites. */
  free: average(valid.map((g) => ending(g.nearFree) - ending(g.anyFree)), 3),
  kinds: KINDS.map((kind) => ({
    kind, end: mean(valid.map((g) => ending(g[kind]))), median: median(valid.map((g) => ending(g[kind]))),
    doses: Array.from({ length: LAST + 1 }, (_, at) => mean(valid.map((g) => g[kind][at].dose ?? 0))),
    killed: median(valid.map((g) => killed(g[kind]))), hosts: median(valid.map((g) => g[kind][LAST].hosts)),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
