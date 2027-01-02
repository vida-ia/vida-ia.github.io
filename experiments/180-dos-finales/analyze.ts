/** Preregistered analysis: needs seeds 180001 to 180250 of runs/180; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Sum of the tenths of their young that the living send far away, all the living, and hosts killed so far. */
interface Look { afar: number; hosts: number; killed: number }
const LOOKS = [1_000, 8_000, 20_000, 40_000];
const LAST = 3;
/** The two starts count as ending at the same place if the interval of their difference is within this, in tenths. */
const MARGIN = 1.5;
/** A game ends in the middle from 2 to under 8 tenths: three fifths of the range. */
const MIDDLE = [2, 8];
const EVEN = 0.6;
const ROUNDS = 20_000;
type Kind = 'low' | 'high';
type Games = Record<Kind, Look[][]>;
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 250 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/180/${180_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const all = rows.flatMap(({ games }) => (games ? [games] : []));
/** Both games have someone left at the end. */
const valid = all.filter((g) => g.low[0][LAST].hosts > 0 && g.high[0][LAST].hosts > 0);
const habit = (g: Games, kind: Kind, at: number) => g[kind][0][at].afar / g[kind][0][at].hosts;
const middle = (v: number) => (v >= MIDDLE[0] && v < MIDDLE[1] ? 1 : 0);
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const gap = test(valid.map((g) => habit(g, 'high', LAST) - habit(g, 'low', LAST)), 2);
const ends = valid.map((g) => mean((['low', 'high'] as const).map((kind) => middle(habit(g, kind, LAST)))));
const summary = {
  valid: valid.length,
  extinct: { low: all.filter((g) => g.low[0][LAST].hosts === 0).length, high: all.filter((g) => g.high[0][LAST].hosts === 0).length },
  /** At the first look where it starts still shows. */
  control: test(valid.map((g) => habit(g, 'high', 0) - habit(g, 'low', 0)), 1),
  /** At the end it does not, within the margin. */
  main1: { ...gap, same: gap.from > -MARGIN && gap.to < MARGIN },
  /** Fewer games end in the middle than if any place were as likely. */
  main2: { ...test(ends.map((v) => v - EVEN), 3), middle: mean(ends) },
  looks: LOOKS.map((tick, at) => ({ tick, ...Object.fromEntries((['low', 'high'] as const).map((kind) => {
    const values = valid.map((g) => habit(g, kind, at));
    return [kind, { mean: mean(values), fifths: [0, 1, 2, 3, 4].map((i) => values.filter((v) => Math.min(4, Math.floor(v / 2)) === i).length) }];
  })) })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
