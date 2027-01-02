/** Preregistered analysis: needs seeds 183001 to 183250 of runs/183; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Sum of the tenths of their young that the living send far away, all the living, and hosts killed so far. */
interface Look { afar: number; hosts: number; killed: number }
const LAST = 3;
const ROUNDS = 20_000;
/** `own`: the usual chances of change. `other`: those that give as many changes in a birth as the other length has with the usual ones. */
type Games = Record<'short' | 'long', Record<'own' | 'other', Look[]>>;
interface Row { seed: number; times: number; games: Games | null }
const rows = Array.from({ length: 250 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/183/${183_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const all = rows.flatMap(({ games, times }) => (games ? [{ games, times }] : []));
/** The four games by length and by how many changes they have in a birth. */
const four = (g: Games) => ({ shortFew: g.short.own, shortMany: g.short.other, longFew: g.long.other, longMany: g.long.own });
type Four = ReturnType<typeof four>;
const NAMES = ['shortFew', 'shortMany', 'longFew', 'longMany'] as const;
/** Someone is left at the end of the four games. */
const valid = all.filter(({ games }) => NAMES.every((name) => four(games)[name][LAST].hosts > 0));
const habits = valid.map(({ games }) => Object.fromEntries(NAMES.map((name) => [name, four(games)[name][LAST].afar / four(games)[name][LAST].hosts])) as Record<keyof Four, number>);
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const each = (value: (name: keyof Four) => number) => Object.fromEntries(NAMES.map((name) => [name, value(name)]));
const summary = {
  valid: valid.length,
  times: mean(all.map((v) => v.times)),
  extinct: each((name) => all.filter(({ games }) => four(games)[name][LAST].hosts === 0).length),
  habit: each((name) => mean(habits.map((h) => h[name]))),
  killed: each((name) => median(valid.map(({ games }) => four(games)[name][LAST].killed))),
  /** More changes in a birth, at the same length, lower how many of the young are sent far away. */
  main1: test(habits.map((h) => (h.shortFew - h.shortMany + h.longFew - h.longMany) / 2), 1),
  /** And so does being longer, with as many changes. */
  main2: test(habits.map((h) => (h.shortFew - h.longFew + h.shortMany - h.longMany) / 2), 2),
  /** No prediction: each part of the two. */
  parts: {
    changesIfShort: test(habits.map((h) => h.shortFew - h.shortMany), 3),
    changesIfLong: test(habits.map((h) => h.longFew - h.longMany), 4),
    lengthIfFew: test(habits.map((h) => h.shortFew - h.longFew), 5),
    lengthIfMany: test(habits.map((h) => h.shortMany - h.longMany), 6),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
