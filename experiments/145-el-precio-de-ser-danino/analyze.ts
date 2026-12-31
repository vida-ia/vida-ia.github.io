/** Preregistered analysis: needs seeds 145001 to 145300 of runs/145; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const KINDS = ['few', 'many', 'markFew', 'markMany'] as const;
type Kind = (typeof KINDS)[number];
const MEASURES = ['brood', 'hosts', 'parasites', 'killed'] as const;
type Look = Record<(typeof MEASURES)[number], number>;
type Games = Record<Kind, Look[][]>;
interface Row { seed: number; games: Games | null }
/** Ticks of the looks, as in run.ts; the tests use the last. */
const LOOKS = [2_000, 4_000, 8_000, 16_000];
const MAIN = 3;
/** Young with which a parasite needs the fewest hosts to replace itself, and how far from there still counts as near. */
const BEST = 1 + Math.sqrt(1 + 5 ** 2);
const NEAR = 1;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/145/${145_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** Average of the games of a world. */
const of = (games: Games, kind: Kind, measure: keyof Look = 'brood', look = MAIN) => mean(games[kind].map((g) => g[look][measure]));
/** Without hosts at the end nothing could evolve. */
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => of(games, kind, 'hosts') > 0) ? [games] : []));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const more = (a: Kind, b: Kind, look = MAIN) => above(valid.map((g) => of(g, a, 'brood', look) - of(g, b, 'brood', look)));
/** Whether the median is inside: most worlds over the least, and most under the most. */
const around = (kind: Kind) => {
  const over = above(valid.map((g) => of(g, kind) - (BEST - NEAR)));
  const under = above(valid.map((g) => BEST + NEAR - of(g, kind)));
  return { over, under, inside: over.wins * 2 > over.worlds && under.wins * 2 > under.worlds, p: Math.max(over.p, under.p) };
};
const summary = {
  valid: valid.length,
  best: BEST,
  /** Those that start leaving few end up leaving more than a number that does nothing. */
  main1: more('few', 'markFew'),
  /** Those that start leaving many end up leaving fewer. */
  main2: more('markMany', 'many'),
  /** Those that start leaving few stop near the best number. */
  main3: around('few'),
  secondary: {
    many: around('many'),
    /** Whether those that started leaving many still leave more. */
    apart: more('many', 'few'),
    looks: LOOKS.map((ticks, look) => ({
      ticks,
      medians: Object.fromEntries(KINDS.map((kind) => [kind, Object.fromEntries(MEASURES.map((measure) => [measure, median(valid.map((g) => of(g, kind, measure, look)))]))])),
      rise: more('few', 'markFew', look), fall: more('markMany', 'many', look),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
