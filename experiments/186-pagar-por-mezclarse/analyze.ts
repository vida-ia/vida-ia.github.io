/** Preregistered analysis: needs seeds 186001 to 186200 of runs/186; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Sum of the tenths of their births that the living mix, of their instructions and of the tenths of their young that they send far away, all the living, and hosts killed so far. */
interface Look { dose: number; length: number; afar: number; hosts: number; killed: number }
type Trait = 'dose' | 'length' | 'afar';
const TRAITS: Trait[] = ['dose', 'length', 'afar'];
const LOOKS = [1_000, 3_000, 8_000, 20_000];
const LAST = 3;
const ROUNDS = 20_000;
/** With parasites and free mixing, with parasites and dear mixing, and with dear mixing and no parasites. */
const KINDS = ['free', 'paid', 'healthy'] as const;
type Kind = (typeof KINDS)[number];
interface Row { seed: number; games: Record<Kind, Look[]> | null }
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/186/${186_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const all = rows.flatMap(({ games }) => (games ? [games] : []));
/** Someone is left at the end of the three games. */
const valid = all.filter((g) => KINDS.every((kind) => g[kind][LAST].hosts > 0));
const each = (looks: Look[], trait: Trait, at = LAST) => looks[at][trait] / looks[at].hosts;
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const summary = {
  valid: valid.length,
  extinct: Object.fromEntries(KINDS.map((kind) => [kind, all.filter((g) => g[kind][LAST].hosts === 0).length])),
  /** With parasites, they mix less if it costs. */
  main1: test(valid.map((g) => each(g.free, 'dose') - each(g.paid, 'dose')), 1),
  /** And their programs end longer. */
  main2: test(valid.map((g) => each(g.paid, 'length') - each(g.free, 'length')), 2),
  /** But they still mix more than without parasites at the same cost. */
  main3: test(valid.map((g) => each(g.paid, 'dose') - each(g.healthy, 'dose')), 3),
  /** No prediction: how many more of their young they send far away if mixing costs. */
  afar: test(valid.map((g) => each(g.paid, 'afar') - each(g.free, 'afar')), 4),
  looks: LOOKS.map((tick, at) => ({ tick, ...Object.fromEntries(KINDS.map((kind) => [kind, Object.fromEntries(TRAITS.map((trait) => [trait, mean(valid.map((g) => each(g[kind], trait, at)))]))])) })),
  medianLength: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => each(g[kind], 'length')))])),
  killed: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => g[kind][LAST].killed))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
