/** Preregistered analysis: needs seeds 114001 to 114300 of runs/114; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const DUELS = ['control', 'neutral', 'price', 'variedSameHealthy', 'variedSame', 'variedStart', 'sameStart'] as const;
interface Row {
  seed: number; living: number; duels: Record<(typeof DUELS)[number], number | null>;
}
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/114/${114_001 + i}.json`), 'utf8')));
/** Worlds where no duel ends empty. */
const valid = rows.filter((r) => DUELS.every((d) => r.duels[d] !== null));
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const wins = (duel: (typeof DUELS)[number]) => above(valid.map((r) => r.duels[duel]! - 0.5));
const summary = {
  valid: valid.length,
  control: wins('control'),
  main1: wins('variedSame'),
  main2: wins('variedStart'),
  main3: wins('price'),
  secondary: {
    duels: Object.fromEntries(DUELS.map((d) => {
      const shares = valid.map((r) => r.duels[d]!);
      return [d, { ...wins(d), better: shares.filter((v) => v >= 0.75).length, worse: shares.filter((v) => v <= 0.25).length }];
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
