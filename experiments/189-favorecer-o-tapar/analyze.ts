/** Preregistered analysis: needs seeds 189001 to 189200 of runs/189; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half whose young are born far away, all the living, and hosts killed so far. */
interface Look { far: number; hosts: number; killed: number }
const LOOKS = [250, 500, 1_000, 3_000];
const MAIN = 2;
const ROUNDS = 20_000;
/** Parasites that stay near, that land anywhere, and none. */
const KINDS = ['near', 'far', 'none'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Look[][]>;
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/189/${189_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const valid = rows.flatMap(({ games }) => (games ? [games] : []));
/** Share of the living in each world; a game in which nobody is left counts as what is given. */
const share = (games: Games, kind: Kind, at = MAIN, gone = 0) => mean(games[kind].map((looks) => (looks[at].hosts > 0 ? looks[at].far / looks[at].hosts : gone)));
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const summary = {
  valid: valid.length,
  /** Positive control: near parasites help those whose young are born far away. */
  control: test(valid.map((g) => share(g, 'near') - share(g, 'none')), 1),
  /** Parasites that land anywhere make them lose less than without parasites. */
  main1: test(valid.map((g) => share(g, 'far') - share(g, 'none')), 2),
  /** But they still lose: they are under half. A game with nobody left counts as one, against it. */
  main2: test(valid.map((g) => share(g, 'far', MAIN, 1) - 0.5), 3),
  /** No prediction. */
  nearHalf: test(valid.map((g) => share(g, 'near') - 0.5), 4),
  nearFar: test(valid.map((g) => share(g, 'near') - share(g, 'far')), 5),
  looks: LOOKS.map((tick, at) => ({ tick, ...Object.fromEntries(KINDS.map((kind) => [kind, { share: mean(valid.map((g) => share(g, kind, at))), extinct: valid.flatMap((g) => g[kind]).filter((looks) => looks[at].hosts === 0).length }])) })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
