/** Preregistered analysis: needs seeds 146001 to 146300 of runs/146; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** As in run.ts. */
const PRICES = { high: 2.5, middle: 5, low: 8 };
type Kind = keyof typeof PRICES;
const KINDS = Object.keys(PRICES) as Kind[];
const MEASURES = ['brood', 'hosts', 'parasites', 'killed'] as const;
type Look = Record<(typeof MEASURES)[number], number>;
type Games = Record<Kind, Look[][]>;
interface Row { seed: number; games: Games | null }
/** Ticks of the looks, as in run.ts; the tests use the last. */
const LOOKS = [4_000, 8_000, 16_000, 24_000];
const MAIN = 3;
/** Young with which a parasite needs the fewest hosts to replace itself, and the share of it that still counts as near. */
const best = (kind: Kind) => 1 + Math.sqrt(1 + PRICES[kind] ** 2);
const NEAR = 0.25;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/146/${146_001 + i}.json`), 'utf8')));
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
/** Whether the median is near the sum: most worlds over the least, and most under the most. */
const around = (kind: Kind, look = MAIN) => {
  const [least, most] = [best(kind) * (1 - NEAR), best(kind) * (1 + NEAR)];
  const over = above(valid.map((g) => of(g, kind, 'brood', look) - least));
  const under = above(valid.map((g) => most - of(g, kind, 'brood', look)));
  return { best: best(kind), least, most, median: median(valid.map((g) => of(g, kind, 'brood', look))), over, under, inside: over.wins * 2 > over.worlds && under.wins * 2 > under.worlds, p: Math.max(over.p, under.p) };
};
const more = (a: Kind, b: Kind, look = MAIN) => above(valid.map((g) => of(g, a, 'brood', look) - of(g, b, 'brood', look)));
const summary = {
  valid: valid.length,
  /** The higher the price, the fewer young. */
  control: { middleHigh: more('middle', 'high'), lowMiddle: more('low', 'middle') },
  main1: around('high'),
  main2: around('middle'),
  main3: around('low'),
  secondary: {
    /** Whether the median is over the sum itself. */
    exact: Object.fromEntries(KINDS.map((kind) => [kind, above(valid.map((g) => of(g, kind) - best(kind)))])),
    looks: LOOKS.map((ticks, look) => ({
      ticks, medians: Object.fromEntries(KINDS.map((kind) => [kind, Object.fromEntries(MEASURES.map((measure) => [measure, median(valid.map((g) => of(g, kind, measure, look)))]))])),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
