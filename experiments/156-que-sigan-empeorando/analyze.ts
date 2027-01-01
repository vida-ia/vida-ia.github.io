/** Preregistered analysis: needs seeds 156001 to 156175 of runs/156; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; share is the average of the living that mix during it, and brood what parasites inherit, which does nothing if they are steady. */
interface Look { share: number | null; mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** All parasites start leaving twenty young: always so many, or as many as each one inherits. */
const KINDS = ['worsen', 'steady'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Look[]>;
interface Row { seed: number; games: Games | null }
const STRETCH = 8_000;
const ROUNDS = 20_000;
const START_BROOD = 20;
/** The first stretch, the last, and how many of the last count as the end. */
const [FIRST, LAST, ENDING] = [0, 8, 3];
const rows = Array.from({ length: 175 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/156/${156_001 + i}.json`), 'utf8')));
/** Without hosts nobody could win. */
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => games[kind].every((look) => look.share !== null)) ? [games] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const share = (looks: Look[], at: number) => looks[at].share ?? 0;
const ending = (looks: Look[]) => mean(Array.from({ length: ENDING }, (_, i) => share(looks, LAST - i)));
const advance = (looks: Look[]) => ending(looks) - share(looks, FIRST);
/** Mixing has the majority. */
const taken = (looks: Look[], at: number) => Number(share(looks, at) > 0.5);
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Average of a difference in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const count = (test: (games: Games) => boolean) => valid.filter(test).length;
const summary = {
  valid: valid.length,
  /** Those that can evolve end leaving more than twenty young. */
  control: above(valid.map((g) => g.worsen[LAST].brood - START_BROOD)),
  /** From the first stretch to the end, the share that mixes changes for the better with those that can get worse. */
  main1: average(valid.map((g) => advance(g.worsen) - advance(g.steady)), 1),
  /** At the end the share that mixes is greater with those that can get worse. */
  main2: average(valid.map((g) => ending(g.worsen) - ending(g.steady)), 2),
  /** No prediction: difference in the first stretch, and how the share changes with each kind. */
  first: average(valid.map((g) => share(g.worsen, FIRST) - share(g.steady, FIRST)), 3),
  changes: Object.fromEntries(KINDS.map((kind, i) => [kind, average(valid.map((g) => advance(g[kind])), 4 + i)])),
  /** No prediction: of the worlds that mixing has at the end with only one of the two, those with the ones that can get worse. */
  end: above(valid.map((g) => taken(g.worsen, LAST) - taken(g.steady, LAST))),
  secondary: Object.fromEntries(KINDS.map((kind) => [kind, {
    stretches: Array.from({ length: LAST + 1 }, (_, at) => ({
      ticks: (at + 1) * STRETCH, taken: count((g) => taken(g[kind], at) === 1), average: mean(valid.map((g) => share(g[kind], at))),
      ...Object.fromEntries((['hosts', 'parasites', 'killed'] as const).map((m) => [m, median(valid.map((g) => g[kind][at][m]))])),
      brood: kind === 'steady' ? START_BROOD : median(valid.map((g) => g[kind][at].brood)),
    })),
    /** Of the worlds that mixing had in the first stretch, those that it has at the end; and those that it wins later. */
    kept: { had: count((g) => taken(g[kind], FIRST) === 1), has: count((g) => taken(g[kind], FIRST) === 1 && taken(g[kind], LAST) === 1), won: count((g) => taken(g[kind], FIRST) === 0 && taken(g[kind], LAST) === 1) },
  }])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
