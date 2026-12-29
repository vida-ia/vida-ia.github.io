/** Preregistered analysis: needs seeds 97001 to 97200 of runs/097; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const TIMES = ['start', 'mutating', 'still', 'plainStill'] as const;
const FUTURES = ['mutating', 'still', 'plainStill'] as const;
type Future = (typeof FUTURES)[number];
type PerTime<T> = Record<(typeof TIMES)[number], T>;
interface Row { seed: number; living: PerTime<number>; sterile: PerTime<number | null>; kinds: PerTime<number>; duels: Record<'control' | 'stillMixing' | Future, number | null> }
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/097/${97_001 + i}.json`), 'utf8')));
/** A future that dies out has lost against the population it came from. */
const against = (r: Row, future: Future) => (r.living[future] === 0 ? 0 : r.duels[future]);
const valid = rows.filter((r) => r.duels.control !== null && FUTURES.every((f) => against(r, f) !== null));
/** Clearly worse than what it was, as in experiments 095 and 096. */
const worse = (r: Row, future: Future) => against(r, future)! <= 0.25;
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const onlyMutating = valid.filter((r) => worse(r, 'mutating') && !worse(r, 'still')).length;
const onlyStill = valid.filter((r) => worse(r, 'still') && !worse(r, 'mutating')).length;
const perFuture = <T>(measure: (f: Future) => T) => Object.fromEntries(FUTURES.map((f) => [f, measure(f)]));
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.duels.control! - 0.5)),
  main1: { onlyMutating, onlyStill, p: binomialP(onlyMutating, onlyMutating + onlyStill) },
  main2: above(valid.map((r) => against(r, 'still')! - 0.5)),
  secondary: {
    clearlyWorse: perFuture((f) => valid.filter((r) => worse(r, f)).length),
    clearlyBetter: perFuture((f) => valid.filter((r) => against(r, f)! >= 0.75).length),
    beatsStart: perFuture((f) => above(valid.map((r) => against(r, f)! - 0.5))),
    stillMixing: above(valid.filter((r) => r.duels.stillMixing !== null).map((r) => r.duels.stillMixing! - 0.5)),
    extinct: perFuture((f) => valid.filter((r) => r.living[f] === 0).length),
    /** Different programs for every hundred living. */
    kinds: Object.fromEntries(TIMES.map((t) => [t, median(valid.filter((r) => r.living[t] > 0).map((r) => (100 * r.kinds[t]) / r.living[t]))])),
    sterile: Object.fromEntries(TIMES.map((t) => [t, median(valid.filter((r) => r.sterile[t] !== null).map((r) => r.sterile[t]!))])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
