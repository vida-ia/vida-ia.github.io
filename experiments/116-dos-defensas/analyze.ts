/** Preregistered analysis: needs seeds 116001 to 116300 of runs/116; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const POPULATIONS = ['start', 'alone', 'mixed', 'aloneSick', 'mixedSick'] as const;
const DUELS = ['control', 'alone', 'mixed', 'sick'] as const;
type Name = (typeof POPULATIONS)[number];
type Each<T> = Record<Name, T>;
interface Row {
  seed: number; living: Each<number>; instructions: Each<number>; reach: Each<number>; kinds: Each<number>;
  killed: { aloneSick: number; mixedSick: number }; duels: Record<(typeof DUELS)[number], number | null>;
}
/** A population grows if its programs are this much longer, on average, than those of the same future without parasites. */
const GROWN = 3;
const QUARTER = 0.25;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/116/${116_001 + i}.json`), 'utf8')));
/** Worlds where every population is alive. */
const valid = rows.filter((r) => POPULATIONS.every((p) => r.living[p] > 0));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Chance of so few or fewer if each of n worlds had that share. */
const fewP = (count: number, n: number, share: number) => {
  let total = 0;
  let term = n * Math.log(1 - share);
  for (let k = 0; k <= count; k++) {
    total += Math.exp(term);
    term += Math.log((n - k) / (k + 1)) + Math.log(share / (1 - share));
  }
  return Math.min(1, total);
};
const longer = (a: Name, b: Name) => above(valid.map((r) => r.instructions[a] - r.instructions[b]));
const grown = (sick: Name, healthy: Name) => valid.filter((r) => r.instructions[sick] - r.instructions[healthy] >= GROWN).length;
const summary = {
  valid: valid.length,
  control: longer('aloneSick', 'alone'),
  main1: longer('mixedSick', 'aloneSick'),
  main2: { worlds: valid.length, grown: grown('mixedSick', 'mixed'), p: fewP(grown('mixedSick', 'mixed'), valid.length, QUARTER) },
  secondary: {
    grownAlone: grown('aloneSick', 'alone'),
    longer: { mixedSickMixed: longer('mixedSick', 'mixed'), mixedAlone: longer('mixed', 'alone') },
    killedLessMixing: above(valid.map((r) => r.killed.aloneSick - r.killed.mixedSick)),
    duels: Object.fromEntries(DUELS.map((d) => {
      const shares = valid.map((r) => r.duels[d]).filter((v): v is number => v !== null);
      return [d, { ...above(shares.map((v) => v - 0.5)), better: shares.filter((v) => v >= 0.75).length, worse: shares.filter((v) => v <= 0.25).length, empty: valid.length - shares.length }];
    })),
    medians: {
      ...Object.fromEntries((['living', 'instructions', 'reach', 'kinds'] as const).map((m) => [m, Object.fromEntries(POPULATIONS.map((p) => [p, median(valid.map((r) => r[m][p]))]))])),
      killed: { aloneSick: median(valid.map((r) => r.killed.aloneSick)), mixedSick: median(valid.map((r) => r.killed.mixedSick)) },
    },
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
