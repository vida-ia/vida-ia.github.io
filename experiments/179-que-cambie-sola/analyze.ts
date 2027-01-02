/** Preregistered analysis: needs seeds 179001 to 179150 of runs/179; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Sum of the tenths of their young that the living send far away, all the living, and hosts killed so far. */
interface Look { afar: number; hosts: number; killed: number }
const LOOKS = [1_000, 3_000, 8_000, 20_000];
const LAST = 3;
/** Tenths sent far away on average at the start, and where it would stay without any advantage. */
const START = 5;
const ROUNDS = 20_000;
type Kind = 'parasites' | 'none';
type Games = Record<Kind, Look[][]>;
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/179/${179_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** A game in which nobody is left counts as zero, so no world is lost. */
const habit = (look: Look) => (look.hosts > 0 ? look.afar / look.hosts : 0);
const average = (games: Look[][], at: number) => mean(games.map((looks) => habit(looks[at])));
const valid = rows.flatMap(({ games }) => (games ? [games] : []));
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const test = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const summary = {
  valid: valid.length,
  /** With local parasites more young are sent far away than without. */
  main1: test(valid.map((g) => average(g.parasites, LAST) - average(g.none, LAST)), 1),
  /** With them it goes up from the start. */
  main2: test(valid.map((g) => average(g.parasites, LAST) - START), 2),
  /** And without them it goes down. */
  main3: test(valid.map((g) => average(g.none, LAST) - START), 3),
  looks: LOOKS.map((tick, at) => ({ tick, ...Object.fromEntries((['parasites', 'none'] as const).map((kind) => {
    const looks = valid.flatMap((g) => g[kind]).map((l) => l[at]);
    const left = looks.filter((l) => l.hosts > 0).map(habit);
    return [kind, { mean: mean(valid.map((g) => average(g[kind], at))), extinct: looks.length - left.length, fifths: [0, 1, 2, 3, 4].map((i) => left.filter((v) => Math.min(4, Math.floor(v / 2)) === i).length) }];
  })) })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
