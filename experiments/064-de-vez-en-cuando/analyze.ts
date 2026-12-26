/** Preregistered analysis: needs seeds 64001 to 64150 of runs/064; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const FUTURES = ['plain', 'some', 'always'] as const;
type Future = (typeof FUTURES)[number];
type Each<T> = Record<Future, T>;
interface Meet { before: number | null; meeting: number | null }
interface Row {
  seed: number; survived: Each<boolean>; adapted: Each<number | null>; living: Each<number>; sterile: Each<number | null>;
  someVersusPlain: Meet; someVersusAlways: Meet; alwaysVersusPlain: Meet;
}
const DUELS = ['someVersusPlain', 'someVersusAlways', 'alwaysVersusPlain'] as const;
const GIVE_UP = 50_000;
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/064/${64_001 + i}.json`), 'utf8')));
const valid = rows.filter((r) => FUTURES.every((f) => r.survived[f]) && DUELS.every((d) => r[d].before !== null && r[d].meeting !== null));
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
/** Ticks until it beats its former self; whoever never does counts as the limit. */
const time = (r: Row, f: Future) => r.adapted[f] ?? GIVE_UP;
const later = (a: Future, b: Future) => above(valid.map((r) => time(r, a) - time(r, b)));
const each = <T>(measure: (f: Future) => T) => Object.fromEntries(FUTURES.map((f) => [f, measure(f)]));
const summary = {
  valid: valid.length,
  extinct: each((f) => rows.filter((r) => !r.survived[f]).length),
  adaptedInTime: each((f) => valid.filter((r) => r.adapted[f] !== null).length),
  control: later('always', 'plain'),
  main1: later('always', 'some'),
  main2: above(valid.map((r) => r.someVersusPlain.meeting! - 0.5)),
  secondary: {
    someLaterThanPlain: later('some', 'plain'),
    meeting: Object.fromEntries(DUELS.map((d) => [d, above(valid.map((r) => r[d].meeting! - 0.5))])),
    before: Object.fromEntries(DUELS.map((d) => [d, above(valid.map((r) => r[d].before! - 0.5))])),
    time: each((f) => median(valid.map((r) => time(r, f)))),
    sterile: each((f) => median(valid.map((r) => r.sterile[f]!))), living: each((f) => median(valid.map((r) => r.living[f]))),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
