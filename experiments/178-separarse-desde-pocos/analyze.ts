/** Preregistered analysis: needs seeds 178001 to 178200 of runs/178; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of those whose young are born far away, all the living, and hosts killed so far. */
interface Look { far: number; hosts: number; killed: number }
const LOOKS = [250, 1_000, 3_000, 8_000];
const LAST = 3;
/** Share of the founders whose young are born far away. */
const START = 0.1;
const ROUNDS = 20_000;
type Kind = 'parasites' | 'none';
type Games = Record<Kind, Look[][]>;
interface Row { seed: number; games: Games | null }
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/178/${178_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** A game in which nobody is left counts as none: it goes against what is predicted, and no world is lost. */
const share = (games: Look[][], at: number) => mean(games.map((looks) => (looks[at].hosts > 0 ? looks[at].far / looks[at].hosts : 0)));
const valid = rows.flatMap(({ games }) => (games ? [games] : []));
/** Average of a value in each world, its 95 % interval from drawing worlds again and its p-value from random signs. */
const average = (values: number[], seed: number) => {
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
/** How the games stand at a look: nobody left, only those that send the young away, only the others, or both. */
const count = (kind: Kind, at: number) => {
  const looks = valid.flatMap((g) => g[kind]).map((l) => l[at]);
  const extinct = looks.filter((l) => l.hosts === 0).length;
  const farAlone = looks.filter((l) => l.hosts > 0 && l.far === l.hosts).length;
  const othersAlone = looks.filter((l) => l.hosts > 0 && l.far === 0).length;
  return { extinct, farAlone, othersAlone, both: looks.length - extinct - farAlone - othersAlone };
};
const summary = {
  valid: valid.length,
  /** With local parasites, those whose young are born far away end up as more than they started. */
  main1: average(valid.map((g) => share(g.parasites, LAST) - START), 1),
  /** And more than without parasites. */
  main2: average(valid.map((g) => share(g.parasites, LAST) - share(g.none, LAST)), 2),
  /** No prediction: without parasites, against the start. */
  none: average(valid.map((g) => share(g.none, LAST) - START), 3),
  looks: LOOKS.map((tick, at) => ({ tick, parasites: { share: mean(valid.map((g) => share(g.parasites, at))), ...count('parasites', at) }, none: { share: mean(valid.map((g) => share(g.none, at))), ...count('none', at) } })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
