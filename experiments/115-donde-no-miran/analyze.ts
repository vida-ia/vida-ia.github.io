/** Preregistered analysis: needs seeds 115001 to 115300 of runs/115; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const POPULATIONS = ['start', 'healthy', 'whole', 'runs'] as const;
type Name = (typeof POPULATIONS)[number];
type Each<T> = Record<Name, T>;
interface Row {
  seed: number; living: Each<number>; instructions: Each<number>; kinds: Each<number>; used: Each<number>; reach: Each<number>;
  killed: { whole: number; runs: number };
}
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/115/${115_001 + i}.json`), 'utf8')));
/** Worlds where every population is alive. */
const valid = rows.filter((r) => POPULATIONS.every((p) => r.living[p] > 0));
const MEASURES = {
  length: (r: Row, p: Name) => r.instructions[p],
  reach: (r: Row, p: Name) => r.reach[p],
  /** Instructions that can never run. */
  never: (r: Row, p: Name) => r.instructions[p] - r.reach[p],
  used: (r: Row, p: Name) => r.used[p],
};
/** Worlds where the first population has more than the second; ties, also those that only rounding breaks, do not count. */
const more = (measure: keyof typeof MEASURES, a: Name, b: Name) => {
  const decided = valid.map((r) => MEASURES[measure](r, a) - MEASURES[measure](r, b)).filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const summary = {
  valid: valid.length,
  control: more('never', 'whole', 'healthy'),
  main1: more('never', 'runs', 'whole'),
  main2: more('length', 'runs', 'healthy'),
  main3: more('reach', 'runs', 'whole'),
  secondary: {
    more: Object.fromEntries((Object.keys(MEASURES) as (keyof typeof MEASURES)[]).map((m) => [m, {
      wholeHealthy: more(m, 'whole', 'healthy'), runsHealthy: more(m, 'runs', 'healthy'), runsWhole: more(m, 'runs', 'whole'),
    }])),
    medians: {
      ...Object.fromEntries(Object.entries(MEASURES).map(([m, of]) => [m, Object.fromEntries(POPULATIONS.map((p) => [p, median(valid.map((r) => of(r, p)))]))])),
      living: Object.fromEntries(POPULATIONS.map((p) => [p, median(valid.map((r) => r.living[p]))])),
      kinds: Object.fromEntries(POPULATIONS.map((p) => [p, median(valid.map((r) => r.kinds[p]))])),
      killed: { whole: median(valid.map((r) => r.killed.whole)), runs: median(valid.map((r) => r.killed.runs)) },
    },
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
