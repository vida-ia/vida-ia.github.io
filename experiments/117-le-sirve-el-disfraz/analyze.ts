/** Preregistered analysis: needs seeds 117001 to 117300 of runs/117; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const DUELS = ['control', 'neutral', 'price', 'variedStart', 'variedStartMixing', 'variedSame', 'variedSameMixing'] as const;
interface Row {
  seed: number; living: number; duels: Record<(typeof DUELS)[number], number | null>;
}
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/117/${117_001 + i}.json`), 'utf8')));
/** The duels that the control and the main tests use. */
const NEEDED = ['control', 'neutral', 'price', 'variedStart', 'variedStartMixing'] as const;
/** Worlds where none of those ends empty; the others count where they do not. */
const valid = rows.filter((r) => NEEDED.every((d) => r.duels[d] !== null));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const wins = (duel: (typeof DUELS)[number]) => above(valid.filter((r) => r.duels[duel] !== null).map((r) => r.duels[duel]! - 0.5));
const summary = {
  valid: valid.length,
  control: wins('control'),
  main1: wins('variedStartMixing'),
  /** Worlds where filler does better with one parent than mixing. */
  main2: above(valid.map((r) => r.duels.variedStart! - r.duels.variedStartMixing!)),
  secondary: {
    duels: Object.fromEntries(DUELS.map((d) => {
      const shares = valid.map((r) => r.duels[d]).filter((v): v is number => v !== null);
      return [d, { ...wins(d), better: shares.filter((v) => v >= 0.75).length, worse: shares.filter((v) => v <= 0.25).length, empty: valid.length - shares.length }];
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
