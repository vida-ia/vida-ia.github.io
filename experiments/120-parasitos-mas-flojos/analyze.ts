/** Preregistered analysis: needs seeds 120001 to 120300 of runs/120; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const POPULATIONS = ['start', 'none', 'weak', 'middle', 'strong'] as const;
type Name = (typeof POPULATIONS)[number];
type Each<T> = Record<Name, T>;
interface Row {
  seed: number; living: Each<number>; instructions: Each<number>; reach: Each<number>; kinds: Each<number>;
  killed: Omit<Each<number>, 'start'>; parasites: Omit<Each<number>, 'start'>;
}
/** A population grows if its programs are this much longer, on average, than those of the future without parasites. */
const GROWN = 3;
const QUARTER = 0.25;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/120/${120_001 + i}.json`), 'utf8')));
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
const grown = (sick: Name) => valid.filter((r) => r.instructions[sick] - r.instructions.none >= GROWN).length;
const summary = {
  valid: valid.length,
  control: longer('strong', 'none'),
  main1: longer('middle', 'none'),
  main2: longer('strong', 'middle'),
  main3: { worlds: valid.length, grown: grown('weak'), p: fewP(grown('weak'), valid.length, QUARTER) },
  secondary: {
    grown: { middle: grown('middle'), strong: grown('strong') },
    longer: { weakNone: longer('weak', 'none'), middleWeak: longer('middle', 'weak') },
    medians: {
      ...Object.fromEntries((['living', 'instructions', 'reach', 'kinds'] as const).map((m) => [m, Object.fromEntries(POPULATIONS.map((p) => [p, median(valid.map((r) => r[m][p]))]))])),
      ...Object.fromEntries((['killed', 'parasites'] as const).map((m) => [m, Object.fromEntries((['weak', 'middle', 'strong'] as const).map((p) => [p, median(valid.map((r) => r[m][p]))]))])),
    },
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
