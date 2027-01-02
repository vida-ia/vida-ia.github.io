/** Preregistered analysis: needs seeds 190001 to 190300 of runs/190; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Sum of the tenths of their births that the living mix, of their instructions and of the tenths of their young that they send far away, all the living, and hosts killed so far. */
interface Look { dose: number; length: number; afar: number; hosts: number; killed: number }
type Trait = 'dose' | 'afar';
const TRAITS: Trait[] = ['dose', 'afar'];
const LOOKS = [1_000, 3_000, 8_000, 20_000];
const LAST = 3;
const ROUNDS = 20_000;
/** They send as many far away if the interval of the difference is within this, in tenths. */
const MARGIN = 1;
/** Partner at random among the living or the nearest one, with parasites and without them. */
const KINDS = ['anyone', 'nearest', 'healthyAnyone', 'healthyNearest'] as const;
type Kind = (typeof KINDS)[number];
interface Row { seed: number; games: Record<Kind, Look[]> | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/190/${190_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const all = rows.flatMap(({ games }) => (games ? [games] : []));
/** Someone is left at the end of the four games. */
const valid = all.filter((g) => KINDS.every((kind) => g[kind][LAST].hosts > 0));
const each = (looks: Look[], trait: Trait, at = LAST) => looks[at][trait] / looks[at].hosts;
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const between = (trait: Trait, a: Kind, b: Kind, seed: number) => test(valid.map((g) => each(g[a], trait) - each(g[b], trait)), seed);
const afar = between('afar', 'nearest', 'anyone', 3);
const summary = {
  valid: valid.length,
  extinct: Object.fromEntries(KINDS.map((kind) => [kind, all.filter((g) => g[kind][LAST].hosts === 0).length])),
  /** Positive control: with parasites and the nearest partner they mix more than without parasites. */
  control: between('dose', 'nearest', 'healthyNearest', 1),
  /** With parasites they mix more births if the partner is the nearest one. */
  main1: between('dose', 'nearest', 'anyone', 2),
  /** And send as many of their young far away, within the margin. */
  main2: { ...afar, same: afar.from > -MARGIN && afar.to < MARGIN },
  /** No prediction: the same without parasites. */
  healthy: { dose: between('dose', 'healthyNearest', 'healthyAnyone', 4), afar: between('afar', 'healthyNearest', 'healthyAnyone', 5) },
  looks: LOOKS.map((tick, at) => ({ tick, ...Object.fromEntries(KINDS.map((kind) => [kind, Object.fromEntries(TRAITS.map((trait) => [trait, mean(valid.map((g) => each(g[kind], trait, at)))]))])) })),
  killed: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => g[kind][LAST].killed))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
