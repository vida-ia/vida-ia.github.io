/** Preregistered analysis: needs seeds 162001 to 162120 of runs/162; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 2,000 ticks; share is the average of the living that never mix during it. */
interface Look { share: number | null; never: number; length: number | null; hosts: number; parasites: number; killed: number }
/** With parasites, with as many deaths of hosts drawn at random, or without any; those that never mix start being one in ten. */
const KINDS = ['parasites', 'random', 'none'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Look[]>;
interface Row { seed: number; games: Games | null }
const STRETCH = 2_000;
const LAST = 11;
/** If habits made no difference, each would take the world as often as its share at first. */
const START = 0.1;
const rows = Array.from({ length: 120 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/162/${162_001 + i}.json`), 'utf8')));
/** Without hosts nobody could win. */
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => games[kind][LAST].hosts > 0) ? [games] : []));
/** Those that never mix have the majority at the end. */
const taken = (games: Games, kind: Kind) => games[kind][LAST].never / games[kind][LAST].hosts > 0.5;
const count = (kind: Kind) => valid.filter((g) => taken(g, kind)).length;
/** Chance of so many or fewer of n, each with a chance of p. */
const atMost = (wins: number, n: number, p: number) => {
  let term = (1 - p) ** n;
  let sum = 0;
  for (let k = 0; k <= wins; k++) {
    sum += term;
    term *= ((n - k) / (k + 1)) * (p / (1 - p));
  }
  return Math.min(1, sum);
};
const n = valid.length;
/** Of the worlds that those that never mix take in only one of two games, those in the first. */
const only = (a: Kind, b: Kind) => {
  const [first, second] = [valid.filter((g) => taken(g, a) && !taken(g, b)).length, valid.filter((g) => taken(g, b) && !taken(g, a)).length];
  return { worlds: first + second, wins: first, p: binomialP(first, first + second) };
};
const same = valid.filter((g) => g.random[LAST].killed === g.parasites[LAST].killed).length;
const summary = {
  valid: n,
  /** The deaths at random are as many as those by parasites. */
  control: { worlds: n, wins: same, p: binomialP(same, n) },
  /** Those that never mix take more worlds if the deaths are at random. */
  main1: only('random', 'parasites'),
  /** With deaths at random they take more worlds than one in ten, their share at first: chance of so many or more. */
  main2: { worlds: n, wins: count('random'), p: count('random') === 0 ? 1 : 1 - atMost(count('random') - 1, n, START) },
  /** No prediction: deaths at random against none, and worlds taken in each game. */
  nobody: only('random', 'none'),
  taken: Object.fromEntries(KINDS.map((kind) => [kind, count(kind)])),
  extinct: Object.fromEntries(KINDS.map((kind) => [kind, rows.filter(({ games }) => games && games[kind][LAST].hosts === 0).length])),
  secondary: Object.fromEntries(KINDS.map((kind) => [kind, {
    /** Worlds where only one habit is left at the end of each stretch. */
    stretches: Array.from({ length: LAST + 1 }, (_, at) => ({
      ticks: (at + 1) * STRETCH, average: valid.reduce((sum, g) => sum + g[kind][at].never / g[kind][at].hosts, 0) / n,
      single: valid.filter((g) => g[kind][at].never === 0 || g[kind][at].never === g[kind][at].hosts).length,
      ...Object.fromEntries((['hosts', 'parasites', 'killed'] as const).map((m) => [m, median(valid.map((g) => g[kind][at][m]))])),
    })),
  }])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
