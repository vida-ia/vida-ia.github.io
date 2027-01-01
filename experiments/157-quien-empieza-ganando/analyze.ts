/** Preregistered analysis: needs seeds 157001 to 157175 of runs/157; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, signFlipP, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; share is the average of the living that mix during it. */
interface Look { share: number | null; mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Those that mix start being one in ten, or nine in ten. */
const KINDS = ['few', 'many'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Look[]>;
interface Row { seed: number; games: Games | null }
const STRETCH = 8_000;
const ROUNDS = 20_000;
/** The first stretch, the last, and how many of the last count as the end. */
const [FIRST, LAST, ENDING] = [0, 8, 3];
const rows = Array.from({ length: 175 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/157/${157_001 + i}.json`), 'utf8')));
/** Without hosts nobody could win. */
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => games[kind].every((look) => look.share !== null)) ? [games] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const share = (looks: Look[], at: number) => looks[at].share ?? 0;
const ending = (looks: Look[]) => mean(Array.from({ length: ENDING }, (_, i) => share(looks, LAST - i)));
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
/** How alike two measures order the worlds, with its one-sided p-value from pairing worlds at random. */
const alike = (a: number[], b: number[], seed: number) => {
  const rng = new Rng(seed);
  const rho = spearman(a, b);
  const pool = [...b];
  let extreme = 0;
  for (let round = 0; round < ROUNDS; round++) {
    for (let i = pool.length - 1; i > 0; i--) {
      const k = rng.below(i + 1);
      [pool[i], pool[k]] = [pool[k], pool[i]];
    }
    if (spearman(a, pool) >= rho - 1e-12) extreme++;
  }
  return { rho, p: (extreme + 1) / (ROUNDS + 1) };
};
const ends = (kind: Kind) => valid.map((g) => ending(g[kind]));
const same = count((g) => ending(g.few) > 0.5 === ending(g.many) > 0.5);
const summary = {
  valid: valid.length,
  /** Those that start being nine in ten are still more in the first stretch. */
  control: above(valid.map((g) => share(g.many, FIRST) - share(g.few, FIRST))),
  /** Each world goes to an end of its own, whoever is the majority at first. */
  main1: alike(ends('few'), ends('many'), 1),
  /** At the end the share that mixes is greater if they start being the majority. */
  main2: average(valid.map((g) => ending(g.many) - ending(g.few)), 2),
  /** No prediction: worlds where the same habit has the majority at the end in both games. */
  same,
  /** No prediction: difference in each stretch. */
  differences: Array.from({ length: LAST + 1 }, (_, at) => average(valid.map((g) => share(g.many, at) - share(g.few, at)), 3 + at).mean),
  end: above(valid.map((g) => taken(g.many, LAST) - taken(g.few, LAST))),
  secondary: Object.fromEntries(KINDS.map((kind) => [kind, {
    stretches: Array.from({ length: LAST + 1 }, (_, at) => ({
      ticks: (at + 1) * STRETCH, taken: count((g) => taken(g[kind], at) === 1), average: mean(valid.map((g) => share(g[kind], at))),
      ...Object.fromEntries((['hosts', 'parasites', 'killed'] as const).map((m) => [m, median(valid.map((g) => g[kind][at][m]))])),
    })),
    /** Of the worlds that mixing had in the first stretch, those that it has at the end; and those that it wins later. */
    kept: { had: count((g) => taken(g[kind], FIRST) === 1), has: count((g) => taken(g[kind], FIRST) === 1 && taken(g[kind], LAST) === 1), won: count((g) => taken(g[kind], FIRST) === 0 && taken(g[kind], LAST) === 1) },
  }])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
