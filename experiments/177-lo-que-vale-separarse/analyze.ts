/** Preregistered analysis: needs seeds 177001 to 177170 of runs/177; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half whose young are born far away, all the living, and hosts killed so far. */
interface Look { far: number; hosts: number; killed: number }
const LOOKS = [250, 1_000, 3_000];
const MAIN = 1;
/** Share of the young born far away that is lost, in the order of the games; the tests are about the second. */
const LOSSES = [0.2, 0.4, 0.6, 0.8];
const TESTED = 1;
const ROUNDS = 20_000;
type Kind = 'parasites' | 'none';
type Games = Record<Kind, Look[][]>;
interface Row { seed: number; games: Games[] | null }
const rows = Array.from({ length: 170 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/177/${177_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** A game in which nobody is left counts as none: it goes against what is predicted, and no world is lost. */
const share = (games: Look[][], at: number) => mean(games.map((looks) => (looks[at].hosts > 0 ? looks[at].far / looks[at].hosts : 0)));
/** Only the games with someone left, to see whether that matters; null if there are none. */
const alive = (games: Look[][], at: number) => { const left = games.filter((looks) => looks[at].hosts > 0); return left.length > 0 ? share(left, at) : null; };
const valid = rows.flatMap(({ games }) => (games ? [games] : []));
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const summary = {
  valid: valid.length,
  /** Without parasites and losing four in ten, those whose young are born far away are less than half at 1,000 ticks. */
  main1: average(valid.map((g) => share(g[TESTED].none, MAIN) - 0.5), 1),
  /** With local parasites they are more than without them. */
  main2: average(valid.map((g) => share(g[TESTED].parasites, MAIN) - share(g[TESTED].none, MAIN)), 2),
  /** No prediction: with parasites, against half. */
  half: average(valid.map((g) => share(g[TESTED].parasites, MAIN) - 0.5), 3),
  losses: LOSSES.map((loss, i) => ({
    loss,
    looks: LOOKS.map((tick, at) => Object.fromEntries([['tick', tick], ...(['parasites', 'none'] as const).map((kind) => [kind, {
      share: mean(valid.map((g) => share(g[i][kind], at))),
      alive: mean(valid.map((g) => alive(g[i][kind], at)).filter((v) => v !== null)),
      extinct: valid.flatMap((g) => g[i][kind]).filter((looks) => looks[at].hosts === 0).length,
    }])])),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
