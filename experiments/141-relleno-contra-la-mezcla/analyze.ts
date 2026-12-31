/** Preregistered analysis: needs seeds 141001 to 141300 of runs/141; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half that mixes and of the other. */
type Look = [mixers: number, alone: number];
const KINDS = ['short', 'padded', 'long'] as const;
type Games = Record<(typeof KINDS)[number], { length: number; looks: Look[][] }>;
interface Row { seed: number; games: Games | null }
/** Ticks of the looks, as in run.ts; the tests use the third. */
const LOOKS = [250, 500, 1_000, 3_000];
const MAIN = 2;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/141/${141_001 + i}.json`), 'utf8')));
/** Share of the living in the half that mixes, averaged over the games with someone alive; null if there are none. */
const share = (games: Games, kind: keyof Games, look = MAIN) => {
  const some = games[kind].looks.map((g) => g[look]).filter(([mixers, alone]) => mixers + alone > 0);
  return some.length === 0 ? null : some.reduce((sum, [mixers, alone]) => sum + mixers / (mixers + alone), 0) / some.length;
};
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => share(games, kind) !== null) ? [games] : []));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const of = (games: Games, kind: keyof Games, look = MAIN) => share(games, kind, look) ?? 0.5;
const better = (a: keyof Games, b: keyof Games, look = MAIN) => above(valid.map((g) => of(g, a, look) - of(g, b, look)));
const summary = {
  valid: valid.length,
  /** With short programs, breeding alone beats always mixing. */
  control: above(valid.map((g) => 0.5 - of(g, 'short'))),
  /** Always mixing does better when the same programs carry filler that never runs. */
  main1: better('padded', 'short'),
  /** Even so, breeding alone still beats it. */
  main2: above(valid.map((g) => 0.5 - of(g, 'padded'))),
  secondary: {
    length: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => g[kind].length))])),
    looks: LOOKS.map((ticks, look) => ({
      ticks,
      ...Object.fromEntries(KINDS.map((kind) => [kind, { ...above(valid.map((g) => of(g, kind, look) - 0.5)), median: median(valid.map((g) => of(g, kind, look))) }])),
      paddedShort: better('padded', 'short', look), paddedLong: better('padded', 'long', look), longShort: better('long', 'short', look),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
