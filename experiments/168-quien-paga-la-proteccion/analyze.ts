/** Preregistered analysis: needs seeds 168001 to 168120 of runs/168; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half that keeps the least alike, all the living, and hosts killed so far. */
interface Look { unlike: number; hosts: number; killed: number }
const LOOKS = [1_000, 3_000, 8_000, 24_000];
const [FIRST, MAIN] = [0, 1];
const ROUNDS = 20_000;
interface Games { parasites: Look[][]; none: Look[][] }
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 120 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/168/${168_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const living = (games: Look[][], at: number) => games.filter((looks) => looks[at].hosts > 0);
const share = (games: Look[][], at: number) => mean(living(games, at).map((looks) => looks[at].unlike / looks[at].hosts));
/** At least one game of each kind has someone left when it is measured. */
const valid = rows.flatMap(({ games }) => (games && [games.parasites, games.none].every((all) => living(all, MAIN).length > 0) ? [games] : []));
const below = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v - 0.5) > 1e-9);
  const wins = decided.filter((v) => v < 0.5).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const summary = {
  valid: valid.length,
  /** As in experiment 137, without parasites keeping the least alike loses at 1,000 ticks. */
  control: below(valid.map((g) => share(g.none, FIRST))),
  /** With parasites, those that keep the least alike are less than half at 3,000 ticks. */
  main1: average(valid.map((g) => share(g.parasites, MAIN) - 0.5), 1),
  /** They do better than without parasites. */
  main2: average(valid.map((g) => share(g.parasites, MAIN) - share(g.none, MAIN)), 2),
  looks: LOOKS.map((tick, at) => Object.fromEntries([['tick', tick], ...(['parasites', 'none'] as const).map((kind) => {
    const shares = valid.filter((g) => living(g[kind], at).length > 0).map((g) => share(g[kind], at));
    return [kind, { worlds: shares.length, share: mean(shares), aboveHalf: shares.filter((v) => v > 0.5).length }];
  })])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
