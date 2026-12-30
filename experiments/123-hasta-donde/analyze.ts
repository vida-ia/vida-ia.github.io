/** Preregistered analysis: needs seeds 123001 to 123300 of runs/123; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** With the step in the cost of living at instruction 33 or without it, healthy or with parasites. */
const WORLDS = ['step', 'stepSick', 'flat', 'flatSick'] as const;
type Name = (typeof WORLDS)[number];
type Each<T> = Record<Name, T>;
interface Row {
  seed: number; living: Each<number> & { start: number }; instructions: Each<number> & { start: number };
  /** Share of programs with more than 32 instructions. */
  past: Each<number>;
  reach: Each<number>; kinds: Each<number>; killed: Each<number>; parasites: Each<number>;
}
/** A population grows if its programs end this much longer, on average, than at the start. */
const GROWN = 3;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/123/${123_001 + i}.json`), 'utf8')));
/** Worlds where every population is alive. */
const valid = rows.filter((r) => r.living.start > 0 && WORLDS.every((b) => r.living[b] > 0));
/** Differences that only rounding makes do not count. */
const above = (of: (r: Row) => number) => {
  const values = valid.map(of);
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length), median: median(values) };
};
/** Worlds where programs end longer in the first population than in the second. */
const longer = (a: Name, b: Name) => above((r) => r.instructions[a] - r.instructions[b]);
const by = <T>(of: (b: Name) => T) => Object.fromEntries(WORLDS.map((b) => [b, of(b)]));
const summary = {
  valid: valid.length,
  control: longer('stepSick', 'step'),
  main1: longer('flatSick', 'stepSick'),
  main2: above((r) => (r.instructions.flatSick - r.instructions.flat) - (r.instructions.stepSick - r.instructions.step)),
  secondary: {
    healthy: longer('flat', 'step'),
    sickFlat: longer('flatSick', 'flat'),
    grown: by((b) => valid.filter((r) => r.instructions[b] - r.instructions.start >= GROWN).length),
    extinct: by((b) => rows.filter((r) => r.living[b] === 0).length),
    start: median(valid.map((r) => r.instructions.start)),
    medians: Object.fromEntries((['instructions', 'past', 'reach', 'living', 'kinds', 'killed', 'parasites'] as const).map((m) => [m, by((b) => median(valid.map((r) => r[m][b])))])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
