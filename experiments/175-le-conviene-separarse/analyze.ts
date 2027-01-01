/** Preregistered analysis: needs seeds 175001 to 175150 of runs/175; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half whose young are born far away, all the living, and hosts killed so far. */
interface Look { far: number; hosts: number; killed: number }
const LOOKS = [100, 250, 500, 1_000];
const MAIN = 1;
const ROUNDS = 20_000;
interface Games { parasites: Look[][]; none: Look[][] }
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/175/${175_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const living = (games: Look[][], at: number) => games.filter((looks) => looks[at].hosts > 0);
const share = (games: Look[][], at: number) => mean(living(games, at).map((looks) => looks[at].far / looks[at].hosts));
/** At least one game of each kind has someone left at every look. */
const valid = rows.flatMap(({ games }) => (games && [games.parasites, games.none].every((all) => LOOKS.every((_, at) => living(all, at).length > 0)) ? [games] : []));
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
/** In all worlds, valid or not. */
const gone = (kind: keyof Games) => rows.flatMap(({ games }) => games?.[kind] ?? []).filter((looks) => looks[LOOKS.length - 1].hosts === 0).length;
const summary = {
  valid: valid.length,
  /** Games in which nobody is left at the end, to see whether the lost ones are of one kind. */
  extinct: { parasites: gone('parasites'), none: gone('none') },
  /** With local parasites, those whose young are born far away are more than half at 250 ticks. */
  main1: average(valid.map((g) => share(g.parasites, MAIN) - 0.5), 1),
  /** Also without parasites. */
  main2: average(valid.map((g) => share(g.none, MAIN) - 0.5), 2),
  /** And parasites add something to it. */
  main3: average(valid.map((g) => share(g.parasites, MAIN) - share(g.none, MAIN)), 3),
  looks: LOOKS.map((tick, at) => ({ tick, parasites: mean(valid.map((g) => share(g.parasites, at))), none: mean(valid.map((g) => share(g.none, at))), difference: average(valid.map((g) => share(g.parasites, at) - share(g.none, at)), 4 + at) })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
