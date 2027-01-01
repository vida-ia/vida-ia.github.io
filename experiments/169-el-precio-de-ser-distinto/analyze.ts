/** Preregistered analysis: needs seeds 169001 to 169100 of runs/169; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Count { born: number; bred: number }
interface Half { mixed: Count; plain: Count }
/** The half that chooses its partner and the one that keeps the first one. */
interface Game { chose: Half; first: Half }
const KINDS = ['unlike', 'like'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Game[]>;
const ROUNDS = 20_000;
/** Young needed in each group to take its share as good. */
const ENOUGH = 200;
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 100 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/169/${169_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const total = (games: Games, kind: Kind, half: keyof Game, birth: keyof Half, what: keyof Count) => games[kind].reduce((sum, game) => sum + game[half][birth][what], 0);
const share = (games: Games, kind: Kind, half: keyof Game, birth: keyof Half) => total(games, kind, half, birth, 'bred') / total(games, kind, half, birth, 'born');
const GROUPS = KINDS.flatMap((kind) => (['chose', 'first'] as const).flatMap((half) => (['mixed', 'plain'] as const).map((birth) => [kind, half, birth] as const)));
const valid = rows.flatMap(({ games }) => (games && GROUPS.every(([kind, half, birth]) => total(games, kind, half, birth, 'born') >= ENOUGH) ? [games] : []));
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const wins = valid.filter((g) => share(g, 'unlike', 'first', 'mixed') < share(g, 'unlike', 'first', 'plain')).length;
const summary = {
  valid: valid.length,
  /** Among those that keep the first one, fewer of the mixed young breed than of the rest. */
  control: { worlds: valid.length, wins, p: binomialP(wins, valid.length) },
  /** Fewer of the mixed young breed if the partner was the least alike than if it was the first one. */
  main1: average(valid.map((g) => share(g, 'unlike', 'chose', 'mixed') - share(g, 'unlike', 'first', 'mixed')), 1),
  /** And more if it was the most alike. */
  main2: average(valid.map((g) => share(g, 'like', 'chose', 'mixed') - share(g, 'like', 'first', 'mixed')), 2),
  /** No prediction: the same with the young that were not mixed, which should not differ much. */
  plainUnlike: average(valid.map((g) => share(g, 'unlike', 'chose', 'plain') - share(g, 'unlike', 'first', 'plain')), 3),
  plainLike: average(valid.map((g) => share(g, 'like', 'chose', 'plain') - share(g, 'like', 'first', 'plain')), 4),
  groups: GROUPS.map(([kind, half, birth]) => ({ kind, half, birth, bred: mean(valid.map((g) => share(g, kind, half, birth))), born: mean(valid.map((g) => total(g, kind, half, birth, 'born'))) })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
