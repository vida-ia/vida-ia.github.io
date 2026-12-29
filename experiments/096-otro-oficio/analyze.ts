/** Preregistered analysis: needs seeds 96001 to 96300 of runs/096; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Both = Record<'alone' | 'mixing', number | null>;
interface Row { seed: number; living: Record<'start' | 'last', number>; sterile: Record<'start' | 'last', number | null>; duels: Record<'adapted' | 'mixed', Both> }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/096/${96_001 + i}.json`), 'utf8')));
const valid = rows.filter((r) => [r.duels.adapted, r.duels.mixed].every((d) => d.alone !== null && d.mixing !== null));
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Where one side takes nearly everything in both duels, there is no room to see a difference. */
const FULL = 0.95;
const roomy = valid.filter((r) => !(r.duels.mixed.alone! >= FULL && r.duels.mixed.mixing! >= FULL) && !(r.duels.mixed.alone! <= 1 - FULL && r.duels.mixed.mixing! <= 1 - FULL));
/** Clearly worse than what it was, as in experiment 095. */
const worse = valid.filter((r) => r.duels.mixed.alone! <= 0.25);
const summary = {
  valid: valid.length,
  control: { alone: above(valid.map((r) => r.duels.adapted.alone! - 0.5)), mixing: above(valid.map((r) => r.duels.adapted.mixing! - 0.5)) },
  main1: above(roomy.map((r) => r.duels.mixed.mixing! - r.duels.mixed.alone!)),
  main2: above(worse.map((r) => r.duels.mixed.mixing! - 0.5)),
  secondary: {
    mixed: { alone: above(valid.map((r) => r.duels.mixed.alone! - 0.5)), mixing: above(valid.map((r) => r.duels.mixed.mixing! - 0.5)) },
    clearlyWorse: { alone: worse.length, mixing: valid.filter((r) => r.duels.mixed.mixing! <= 0.25).length },
    worseMedian: { alone: median(worse.map((r) => r.duels.mixed.alone!)), mixing: median(worse.map((r) => r.duels.mixed.mixing!)) },
    /** The same comparison for a population that never mixed. */
    adapted: above(valid.map((r) => r.duels.adapted.mixing! - r.duels.adapted.alone!)),
    sterile: { start: median(valid.map((r) => r.sterile.start!)), last: median(valid.map((r) => r.sterile.last!)) },
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
