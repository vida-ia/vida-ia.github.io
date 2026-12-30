/** Preregistered analysis: needs seeds 99001 to 99240 of runs/099; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const FUTURES = ['plain', 'little', 'always'] as const;
type Future = (typeof FUTURES)[number];
const TIMES = ['start', ...FUTURES] as const;
type PerTime<T> = Record<(typeof TIMES)[number], T>;
interface Row { seed: number; living: PerTime<number>; sterile: PerTime<number | null>; kinds: PerTime<number>; duels: Record<'control' | 'littlePlain' | 'littleAlways' | Future, number | null> }
const rows = Array.from({ length: 240 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/099/${99_001 + i}.json`), 'utf8')));
/** A future that dies out has lost against the population it came from. */
const against = (r: Row, f: Future) => (r.living[f] === 0 ? 0 : r.duels[f]);
/** A duel between two futures is lost by the one that dies out, and void if both do. */
const between = (r: Row, key: 'littlePlain' | 'littleAlways', other: Future) => (r.living.little === 0 ? (r.living[other] === 0 ? null : 0) : r.living[other] === 0 ? 1 : r.duels[key]);
const valid = rows.filter((r) => r.duels.control !== null && FUTURES.every((f) => against(r, f) !== null) && between(r, 'littlePlain', 'plain') !== null);
const above = (values: (number | null)[]) => {
  const decided = values.filter((v): v is number => v !== null && v !== 0.5);
  const wins = decided.filter((v) => v > 0.5).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length), equivalence: equivalenceP(wins, decided.length, 0.15) };
};
/** Clearly worse than what it was, as in experiments 095 to 098. */
const worse = (r: Row, f: Future) => against(r, f)! <= 0.25;
const onlyAlways = valid.filter((r) => worse(r, 'always') && !worse(r, 'little')).length;
const onlyLittle = valid.filter((r) => worse(r, 'little') && !worse(r, 'always')).length;
const perFuture = <T>(measure: (f: Future) => T) => Object.fromEntries(FUTURES.map((f) => [f, measure(f)]));
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.duels.control)),
  main1: { onlyAlways, onlyLittle, p: binomialP(onlyAlways, onlyAlways + onlyLittle) },
  main2: above(valid.map((r) => between(r, 'littlePlain', 'plain'))),
  secondary: {
    clearlyWorse: perFuture((f) => valid.filter((r) => worse(r, f)).length),
    clearlyBetter: perFuture((f) => valid.filter((r) => against(r, f)! >= 0.75).length),
    beatsStart: perFuture((f) => above(valid.map((r) => against(r, f)))),
    littleAlways: above(valid.map((r) => between(r, 'littleAlways', 'always'))),
    extinct: perFuture((f) => valid.filter((r) => r.living[f] === 0).length),
    /** Different programs for every hundred living. */
    kinds: Object.fromEntries(TIMES.map((t) => [t, median(valid.filter((r) => r.living[t] > 0).map((r) => (100 * r.kinds[t]) / r.living[t]))])),
    sterile: Object.fromEntries(TIMES.map((t) => [t, median(valid.filter((r) => r.sterile[t] !== null).map((r) => r.sterile[t]!))])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
