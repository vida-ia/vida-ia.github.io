/** Preregistered analysis: needs seeds 142001 to 142300 of runs/142; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half that mixes and of the other. */
type Look = [mixers: number, alone: number];
/** A population: its living, how alike they are, medians of their instructions and of those that could run, and its games. */
interface Side { living: number; alike: number; length: number; core: number; looks: Look[][] }
interface Row { seed: number; alone: Side | null; mixed: Side | null }
/** Ticks of the looks, as in run.ts; the tests use the third. */
const LOOKS = [250, 500, 1_000, 3_000];
const MAIN = 2;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/142/${142_001 + i}.json`), 'utf8')));
/** Share of the living in the half that mixes, averaged over the games with someone alive; null if there are none. */
const share = (side: Side, look = MAIN) => {
  const some = side.looks.map((g) => g[look]).filter(([mixers, alone]) => mixers + alone > 0);
  return some.length === 0 ? null : some.reduce((sum, [mixers, alone]) => sum + mixers / (mixers + alone), 0) / some.length;
};
const valid = rows.flatMap(({ alone, mixed }) => (alone && mixed && share(alone) !== null && share(mixed) !== null ? [{ alone, mixed }] : []));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const of = (side: Side, look = MAIN) => share(side, look) ?? 0.5;
/** Worlds where the population that evolved mixing has more of something. */
const more = (measure: (side: Side) => number) => ({
  ...above(valid.map((w) => measure(w.mixed) - measure(w.alone))),
  mixed: median(valid.map((w) => measure(w.mixed))), alone: median(valid.map((w) => measure(w.alone))),
});
const summary = {
  valid: valid.length,
  /** Where no one mixed before, breeding alone beats always mixing. */
  control: above(valid.map((w) => 0.5 - of(w.alone))),
  /** Mixing does better in the population that evolved mixing. */
  main1: more(of),
  /** Even there, breeding alone beats it. */
  main2: above(valid.map((w) => 0.5 - of(w.mixed))),
  /** Fewer instructions could run in the population that evolved mixing. */
  main3: above(valid.map((w) => w.alone.core - w.mixed.core)),
  secondary: {
    core: more((s) => s.core), coreShare: more((s) => s.core / s.length), length: more((s) => s.length), alike: more((s) => s.alike), living: more((s) => s.living),
    looks: LOOKS.map((ticks, look) => ({
      ticks, better: more((s) => of(s, look)),
      wins: { alone: above(valid.map((w) => of(w.alone, look) - 0.5)), mixed: above(valid.map((w) => of(w.mixed, look) - 0.5)) },
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
