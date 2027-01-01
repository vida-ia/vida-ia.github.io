/** Preregistered analysis: needs seeds 176001 to 176150 of runs/176; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half that mixes, all the living, and hosts killed so far. */
interface Look { mixed: number; hosts: number; killed: number }
const LOOKS = [500, 1_000, 3_000, 8_000];
const LAST = 3;
const ROUNDS = 20_000;
/** Games in which all the young are born next to their mother, and in which they are born anywhere. */
interface Games { beside: Look[][]; anywhere: Look[][] }
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/176/${176_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const living = (games: Look[][], at: number) => games.filter((looks) => looks[at].hosts > 0);
const share = (games: Look[][], at: number) => mean(living(games, at).map((looks) => looks[at].mixed / looks[at].hosts));
/** At least one game of each kind has someone left at the end. */
const valid = rows.flatMap(({ games }) => (games && [games.beside, games.anywhere].every((all) => living(all, LAST).length > 0) ? [games] : []));
/** In all worlds, valid or not. */
const gone = (kind: keyof Games) => rows.flatMap(({ games }) => games?.[kind] ?? []).filter((looks) => looks[LAST].hosts === 0).length;
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const summary = {
  valid: valid.length,
  extinct: { beside: gone('beside'), anywhere: gone('anywhere') },
  /** Born next to their mother, those that mix are more than half at the end. */
  control: average(valid.map((g) => share(g.beside, LAST) - 0.5), 1),
  /** Also born anywhere. */
  main1: average(valid.map((g) => share(g.anywhere, LAST) - 0.5), 2),
  /** But less. */
  main2: average(valid.map((g) => share(g.beside, LAST) - share(g.anywhere, LAST)), 3),
  looks: LOOKS.map((tick, at) => ({ tick, beside: mean(valid.map((g) => share(g.beside, at))), anywhere: mean(valid.map((g) => share(g.anywhere, at))) })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
