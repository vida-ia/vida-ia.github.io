/** Preregistered analysis: needs seeds 118001 to 118300 of runs/118; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const CONTESTS = ['bare', 'same', 'varied', 'healthy', 'healthyVaried'] as const;
/** Those that the control and the main tests use. */
const NEEDED = ['bare', 'same', 'varied'] as const;
type Name = (typeof CONTESTS)[number];
/** Share of the half that mixes, and deaths by parasites. */
type Row = { seed: number; living: number } & Record<Name, { share: number; killed: number } | null>;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/118/${118_001 + i}.json`), 'utf8')));
/** Worlds where none of the needed contests ends empty; the others count where they do not. */
const valid = rows.filter((r) => NEEDED.every((c) => r[c] !== null));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const shares = (c: Name) => valid.map((r) => r[c]).filter((v) => v !== null).map((v) => v.share);
const mixingWins = (c: Name) => above(shares(c).map((v) => v - 0.5));
/** Worlds where the half that mixes does better in the first contest than in the second. */
const paysMore = (a: Name, b: Name) => above(valid.filter((r) => r[a] && r[b]).map((r) => r[a]!.share - r[b]!.share));
const summary = {
  valid: valid.length,
  control: mixingWins('bare'),
  main1: paysMore('varied', 'bare'),
  main2: paysMore('varied', 'same'),
  secondary: {
    sameBare: paysMore('same', 'bare'),
    healthyVariedHealthy: paysMore('healthyVaried', 'healthy'),
    contests: Object.fromEntries(CONTESTS.map((c) => [c, {
      ...mixingWins(c), better: shares(c).filter((v) => v >= 0.75).length, worse: shares(c).filter((v) => v <= 0.25).length,
      empty: valid.length - shares(c).length, killed: median(valid.filter((r) => r[c]).map((r) => r[c]!.killed)),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
