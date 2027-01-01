/** Preregistered analysis: needs seeds 159001 to 159150 of runs/159; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; share is the average of the living that mix three births in ten during it. */
interface Look { share: number | null; mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Births that the other half mixes. */
const KINDS = ['never', 'always'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Look[]>;
interface Row { seed: number; games: Games | null }
const STRETCH = 8_000;
const ROUNDS = 20_000;
/** The last stretch, and how many of the last count as the end. */
const [LAST, ENDING] = [8, 3];
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/159/${159_001 + i}.json`), 'utf8')));
/** Without hosts nobody could win. */
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => games[kind].every((look) => look.share !== null)) ? [games] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const share = (looks: Look[], at: number) => looks[at].share ?? 0;
const ending = (looks: Look[]) => mean(Array.from({ length: ENDING }, (_, i) => share(looks, LAST - i)));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const ends = (kind: Kind) => valid.map((g) => ending(g[kind]));
const summary = {
  valid: valid.length,
  /** Parasites are about: where the others never mix they kill more hosts than there are in the world. */
  control: above(valid.map((g) => g.never[LAST].killed - 1_000)),
  /** Mixing now and then has more than half of the living at the end against those that always mix. */
  main1: above(ends('always').map((v) => v - 0.5)),
  /** Against those that never mix it has less than half. */
  main2: average(ends('never').map((v) => v - 0.5), 1),
  /** Parasites kill less in all the game where the others always mix. */
  main3: above(valid.map((g) => g.never[LAST].killed - g.always[LAST].killed)),
  secondary: Object.fromEntries(KINDS.map((kind) => [kind, {
    end: mean(ends(kind)),
    /** Worlds at the end by tenths of share. */
    spread: ends(kind).reduce((all, v) => { all[Math.min(9, Math.floor(v * 10))]++; return all; }, Array<number>(10).fill(0)),
    stretches: Array.from({ length: LAST + 1 }, (_, at) => ({
      ticks: (at + 1) * STRETCH, taken: valid.filter((g) => share(g[kind], at) > 0.5).length, average: mean(valid.map((g) => share(g[kind], at))),
      ...Object.fromEntries((['hosts', 'parasites', 'killed'] as const).map((m) => [m, median(valid.map((g) => g[kind][at][m]))])),
    })),
  }])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
