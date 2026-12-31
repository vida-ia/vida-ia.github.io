/** Preregistered analysis: needs seeds 144001 to 144300 of runs/144; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const KINDS = ['anywhere', 'near', 'mark', 'markNear'] as const;
type Kind = (typeof KINDS)[number];
const MEASURES = ['brood', 'hosts', 'parasites', 'killed'] as const;
type Look = Record<(typeof MEASURES)[number], number>;
type Games = Record<Kind, Look[][]>;
interface Row { seed: number; games: Games | null }
/** Ticks of the looks, as in run.ts; the tests use the last. */
const LOOKS = [1_000, 2_000, 4_000, 8_000];
const MAIN = 3;
/** Young that all leave at first. */
const FIRST = 5;
/** Shares of worlds this close to one half count as no difference. */
const MARGIN = 0.1;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/144/${144_001 + i}.json`), 'utf8')));
const valid = rows.flatMap(({ games }) => (games ? [games] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** Average of the games of a world. */
const of = (games: Games, kind: Kind, measure: keyof Look, look = MAIN) => mean(games[kind].map((g) => g[look][measure]));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length), sameP: equivalenceP(wins, decided.length, MARGIN) };
};
const more = (measure: keyof Look, a: Kind, b: Kind, look = MAIN) => above(valid.map((g) => of(g, a, measure, look) - of(g, b, measure, look)));
const summary = {
  valid: valid.length,
  /** Parasites end up leaving more young than a number that does nothing. */
  main1: more('brood', 'anywhere', 'mark'),
  /** Those that fall anywhere end up leaving more young than those that stay near. */
  main2: more('brood', 'anywhere', 'near'),
  /** Fewer hosts live with parasites that evolve than with those that always leave five. */
  main3: more('hosts', 'mark', 'anywhere'),
  secondary: {
    /** Whether the number that does nothing goes up as often as down. */
    drift: { mark: above(valid.map((g) => of(g, 'mark', 'brood') - FIRST)), markNear: above(valid.map((g) => of(g, 'markNear', 'brood') - FIRST)) },
    near: { brood: more('brood', 'near', 'markNear'), hosts: more('hosts', 'markNear', 'near') },
    killed: { anywhere: more('killed', 'anywhere', 'mark'), near: more('killed', 'near', 'markNear') },
    looks: LOOKS.map((ticks, look) => ({
      ticks,
      medians: Object.fromEntries(KINDS.map((kind) => [kind, Object.fromEntries(MEASURES.map((measure) => [measure, median(valid.map((g) => of(g, kind, measure, look)))]))])),
      rise: more('brood', 'anywhere', 'mark', look), place: more('brood', 'anywhere', 'near', look), harm: more('hosts', 'mark', 'anywhere', look),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
