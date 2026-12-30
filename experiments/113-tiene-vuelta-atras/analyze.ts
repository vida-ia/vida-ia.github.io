/** Preregistered analysis: needs seeds 113001 to 113300 of runs/113; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const POPULATIONS = ['start', 'sick', 'back', 'healthyThen', 'healthy'] as const;
const DUELS = ['control', 'sick', 'sickFree', 'backSick', 'backStart', 'back'] as const;
type Each<T> = Record<(typeof POPULATIONS)[number], T>;
interface Row {
  seed: number; living: Each<number>; instructions: Each<number | null>; kinds: Each<number>;
  killed: number; duels: Record<(typeof DUELS)[number], number | null>;
}
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/113/${113_001 + i}.json`), 'utf8')));
/** Worlds where every population is alive and no duel ends empty. */
const valid = rows.filter((r) => POPULATIONS.every((p) => r.living[p] > 0) && DUELS.every((d) => r.duels[d] !== null));
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const longer = (a: keyof Each<number>, b: keyof Each<number>) => above(valid.map((r) => r.instructions[a]! - r.instructions[b]!));
const wins = (duel: (typeof DUELS)[number]) => above(valid.map((r) => r.duels[duel]! - 0.5));
const summary = {
  valid: valid.length,
  control: wins('control'),
  main1: wins('backSick'),
  main2: wins('back'),
  /** Worlds where those that lived with parasites do better against the others if length is free. */
  main3: above(valid.map((r) => r.duels.sickFree! - r.duels.sick!)),
  secondary: {
    longer: { sickHealthy: longer('sick', 'healthyThen'), backSick: longer('back', 'sick'), backHealthy: longer('back', 'healthy') },
    duels: Object.fromEntries(DUELS.map((d) => {
      const shares = valid.map((r) => r.duels[d]!);
      return [d, { ...wins(d), better: shares.filter((v) => v >= 0.75).length, worse: shares.filter((v) => v <= 0.25).length }];
    })),
    medians: {
      ...Object.fromEntries((['living', 'instructions', 'kinds'] as const).map((m) => [m, Object.fromEntries(POPULATIONS.map((p) => [p, median(valid.map((r) => r[m][p]!))]))])),
      killed: median(valid.map((r) => r.killed)),
    },
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
