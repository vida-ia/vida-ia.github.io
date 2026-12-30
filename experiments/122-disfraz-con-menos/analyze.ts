/** Preregistered analysis: needs seeds 122001 to 122300 of runs/122; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const CONTESTS = ['mixBare', 'mixVaried', 'variedSame', 'variedBare', 'healthyVaried', 'strongVariedSame'] as const;
/** Those that the main tests use. */
const NEEDED = ['mixBare', 'mixVaried', 'variedSame'] as const;
type Name = (typeof CONTESTS)[number];
/** Share of the half that mixes, or of the one with its own filler if neither does, and deaths by parasites. */
type Row = { seed: number; living: number } & Record<Name, { share: number; killed: number } | null>;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/122/${122_001 + i}.json`), 'utf8')));
/** Worlds where none of the needed contests ends empty; the others count where they do not. */
const valid = rows.filter((r) => NEEDED.every((c) => r[c] !== null));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const shares = (c: Name) => valid.map((r) => r[c]).filter((v) => v !== null).map((v) => v.share);
/** Worlds where the first half wins. */
const firstWins = (c: Name) => above(shares(c).map((v) => v - 0.5));
/** Worlds where the half that mixes does better in the first contest than in the second. */
const paysMore = (a: Name, b: Name) => above(valid.filter((r) => r[a] && r[b]).map((r) => r[a]!.share - r[b]!.share));
const summary = {
  valid: valid.length,
  control: firstWins('strongVariedSame'),
  main1: firstWins('variedSame'),
  main2: paysMore('mixBare', 'mixVaried'),
  secondary: {
    contests: Object.fromEntries(CONTESTS.map((c) => [c, {
      ...firstWins(c), better: shares(c).filter((v) => v >= 0.75).length, worse: shares(c).filter((v) => v <= 0.25).length,
      empty: valid.length - shares(c).length, killed: median(valid.filter((r) => r[c]).map((r) => r[c]!.killed)),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
