/** Preregistered analysis: needs seeds 161001 to 161120 of runs/161; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 2,000 ticks; share is the average of the living that never mix during it. */
interface Look { share: number | null; never: number; length: number | null; hosts: number; parasites: number; killed: number }
/** Those that never mix start being one in ten or nine in ten, and one in ten without parasites. */
const KINDS = ['few', 'many', 'free'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Look[]>;
interface Row { seed: number; games: Games | null }
const STRETCH = 2_000;
const LAST = 11;
/** If habits made no difference, each would take the world as often as its share at first. */
const START = 0.1;
const rows = Array.from({ length: 120 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/161/${161_001 + i}.json`), 'utf8')));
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
const [onlyFree, onlyFew] = [valid.filter((g) => taken(g, 'free') && !taken(g, 'few')).length, valid.filter((g) => taken(g, 'few') && !taken(g, 'free')).length];
const summary = {
  valid: n,
  /** Parasites are about: where those that never mix start being many they kill more than all that fit in the world at once. */
  control: { worlds: n, wins: valid.filter((g) => g.many[LAST].killed > 1_200).length, p: binomialP(valid.filter((g) => g.many[LAST].killed > 1_200).length, n) },
  /** Those that never mix, when few, take the world less often than one in ten times. */
  main1: { worlds: n, wins: count('few'), p: atMost(count('few'), n, START) },
  /** Those that mix now and then, when few, take most worlds. */
  main2: { worlds: n, wins: n - count('many'), p: binomialP(n - count('many'), n) },
  /** Of the worlds that those that never mix take, when few, only with or only without parasites, those without. */
  main3: { worlds: onlyFree + onlyFew, wins: onlyFree, p: binomialP(onlyFree, onlyFree + onlyFew) },
  /** No prediction: do those that never mix do better than chance without parasites? One-sided. */
  free: { worlds: n, wins: count('free'), p: count('free') === 0 ? 1 : 1 - atMost(count('free') - 1, n, START) },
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
