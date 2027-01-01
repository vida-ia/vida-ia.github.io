/** Preregistered analysis: needs seeds 164001 to 164150 of runs/164; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; dose is the average share of births that the living mix during it. */
interface Look { dose: number | null; each: number[]; length: number | null; hosts: number; parasites: number; killed: number }
/** Young that all parasites leave, in the order of the games; none stands for a world without them. */
const BROODS = [0, 3, 8, 20];
const [NONE, MILD, MIDDLE, HARSH] = [0, 1, 2, 3];
const ROUNDS = 20_000;
/** The last stretch; the end is the average of the last two. */
const LAST = 3;
interface Row { seed: number; games: Look[][] | null }
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/164/${164_001 + i}.json`), 'utf8')));
/** Without hosts there is nothing to measure. */
const valid = rows.flatMap(({ games }) => (games && games.every((looks) => looks[LAST].hosts > 0 && looks.every((look) => look.dose !== null)) ? [games] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const ending = (looks: Look[]) => ((looks[LAST].dose ?? 0) + (looks[LAST - 1].dose ?? 0)) / 2;
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const gap = (more: number, less: number, seed: number) => average(valid.map((g) => ending(g[more]) - ending(g[less])), seed);
const wins = valid.filter((g) => ending(g[HARSH]) > ending(g[NONE])).length;
const summary = {
  valid: valid.length,
  /** As in experiment 158, they mix more with the harshest parasites than without any. */
  control: { worlds: valid.length, wins, p: binomialP(wins, valid.length) },
  /** They mix more with parasites that leave eight young than with those that leave three. */
  main1: gap(MIDDLE, MILD, 1),
  /** And more with those that leave twenty than with those that leave eight. */
  main2: gap(HARSH, MIDDLE, 2),
  /** No prediction: do the mildest make them mix more than a world without any? */
  mild: gap(MILD, NONE, 3),
  broods: BROODS.map((brood, i) => ({
    brood, end: mean(valid.map((g) => ending(g[i]))), median: median(valid.map((g) => ending(g[i]))),
    doses: Array.from({ length: LAST + 1 }, (_, at) => mean(valid.map((g) => g[i][at].dose ?? 0))),
    killed: median(valid.map((g) => g[i][LAST].killed)), parasites: median(valid.map((g) => g[i][LAST].parasites)),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
