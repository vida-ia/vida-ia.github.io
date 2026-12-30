/** Preregistered analysis: needs seeds 121001 to 121300 of runs/121; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Worlds by the young that a parasite leaves in each victim. */
const BROODS = ['b3', 'b5', 'b8', 'b12', 'b20'] as const;
type Name = (typeof BROODS)[number];
type Each<T> = Record<Name, T>;
interface Row {
  seed: number; living: Each<number> & { start: number }; instructions: Each<number> & { start: number };
  reach: Each<number>; kinds: Each<number>; killed: Each<number>; parasites: Each<number>;
}
/** A population grows if its programs end this much longer, on average, than at the start. */
const GROWN = 3;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/121/${121_001 + i}.json`), 'utf8')));
/** Worlds where every population is alive. */
const valid = rows.filter((r) => r.living.start > 0 && BROODS.every((b) => r.living[b] > 0));
/** Worlds where programs end longer in the first population than in the second. */
const longer = (a: Name, b: Name) => {
  const decided = valid.map((r) => r.instructions[a] - r.instructions[b]).filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const by = <T>(of: (b: Name) => T) => Object.fromEntries(BROODS.map((b) => [b, of(b)]));
const summary = {
  valid: valid.length,
  control: longer('b20', 'b3'),
  main1: longer('b5', 'b3'),
  main2: longer('b8', 'b5'),
  main3: longer('b12', 'b8'),
  main4: longer('b20', 'b12'),
  secondary: {
    grown: by((b) => valid.filter((r) => r.instructions[b] - r.instructions.start >= GROWN).length),
    extinct: by((b) => rows.filter((r) => r.living[b] === 0).length),
    start: median(valid.map((r) => r.instructions.start)),
    medians: Object.fromEntries((['instructions', 'reach', 'living', 'kinds', 'killed', 'parasites'] as const).map((m) => [m, by((b) => median(valid.map((r) => r[m][b])))])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
