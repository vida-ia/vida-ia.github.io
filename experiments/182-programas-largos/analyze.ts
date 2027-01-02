/** Preregistered analysis: needs seeds 182001 to 182200 of runs/182; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, signFlipP, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Sum of the tenths of their young that the living send far away, all the living, and hosts killed so far. */
interface Look { afar: number; hosts: number; killed: number }
const LAST = 3;
const ROUNDS = 20_000;
type Kind = 'parasites' | 'none';
type Filler = 'short' | 'long';
type Games = Record<Kind, Record<Filler, Look[]>>;
/** `length` is the mean number of instructions before the filler. */
interface Row { seed: number; length: number | null; games: Games | null }
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/182/${182_001 + i}.json`), 'utf8')));
const KINDS: Kind[] = ['parasites', 'none'];
const FILLERS: Filler[] = ['short', 'long'];
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const all = rows.flatMap(({ games, length }) => (games && length !== null ? [{ games, length }] : []));
/** Someone is left at the end of the four games. */
const valid = all.filter(({ games }) => KINDS.every((kind) => FILLERS.every((filler) => games[kind][filler][LAST].hosts > 0)));
const habit = (games: Games, kind: Kind, filler: Filler) => games[kind][filler][LAST].afar / games[kind][filler][LAST].hosts;
const drop = (games: Games, kind: Kind) => habit(games, kind, 'short') - habit(games, kind, 'long');
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const each = (value: (kind: Kind, filler: Filler) => number) => Object.fromEntries(KINDS.map((kind) => [kind, Object.fromEntries(FILLERS.map((filler) => [filler, value(kind, filler)]))]));
const summary = {
  valid: valid.length,
  extinct: each((kind, filler) => all.filter(({ games }) => games[kind][filler][LAST].hosts === 0).length),
  habit: each((kind, filler) => mean(valid.map(({ games }) => habit(games, kind, filler)))),
  killed: each((kind, filler) => median(valid.map(({ games }) => games[kind][filler][LAST].killed))),
  /** With local parasites, long filler lowers how many of the young are sent far away. */
  main1: test(valid.map(({ games }) => drop(games, 'parasites')), 1),
  /** And lowers it more than without them. */
  main2: test(valid.map(({ games }) => drop(games, 'parasites') - drop(games, 'none')), 2),
  /** No prediction: without parasites. */
  none: test(valid.map(({ games }) => drop(games, 'none')), 3),
  /** No prediction: rank correlation between how long the programs already were and the habit with short filler. */
  length: Object.fromEntries(KINDS.map((kind) => [kind, spearman(valid.map((v) => v.length), valid.map((v) => habit(v.games, kind, 'short')))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
