/** Preregistered analysis: needs seeds 98001 to 98240 of runs/098; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const FUTURES = ['going', 'stopped', 'choosing'] as const;
type Future = (typeof FUTURES)[number];
const TIMES = ['start', 'mixed', ...FUTURES] as const;
type PerTime<T> = Record<(typeof TIMES)[number], T>;
interface Row { seed: number; living: PerTime<number>; sterile: PerTime<number | null>; kinds: PerTime<number>; duels: Record<'control' | 'mixed' | Future, number | null> }
const rows = Array.from({ length: 240 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/098/${98_001 + i}.json`), 'utf8')));
/** A population that dies out has lost against the one it came from. */
const against = (r: Row, time: 'mixed' | Future) => (r.living[time] === 0 ? 0 : r.duels[time]);
const valid = rows.filter((r) => r.duels.control !== null && (['mixed', ...FUTURES] as const).every((t) => against(r, t) !== null));
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Clearly worse than what it was after mixing, as in experiments 095 to 097. */
const spoiled = valid.filter((r) => against(r, 'mixed')! <= 0.25);
/** Where one side takes nearly everything in both duels, there is no room to see a difference. */
const FULL = 0.95;
const roomy = (a: Future, b: Future) => valid.filter((r) => !(against(r, a)! >= FULL && against(r, b)! >= FULL) && !(against(r, a)! <= 1 - FULL && against(r, b)! <= 1 - FULL));
const beats = (list: Row[]) => Object.fromEntries(FUTURES.map((f) => [f, list.filter((r) => against(r, f)! > 0.5).length]));
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.duels.control! - 0.5)),
  main1: above(spoiled.map((r) => against(r, 'choosing')! - 0.5)),
  main2: above(roomy('stopped', 'going').map((r) => against(r, 'stopped')! - against(r, 'going')!)),
  secondary: {
    spoiled: { worlds: spoiled.length, beatStart: beats(spoiled) },
    stillSpoiled: Object.fromEntries(FUTURES.map((f) => [f, spoiled.filter((r) => against(r, f)! <= 0.25).length])),
    all: { mixed: valid.filter((r) => against(r, 'mixed')! > 0.5).length, ...beats(valid) },
    clearlyWorse: Object.fromEntries(FUTURES.map((f) => [f, valid.filter((r) => against(r, f)! <= 0.25).length])),
    /** Different programs for every hundred living. */
    kinds: Object.fromEntries(TIMES.map((t) => [t, median(valid.filter((r) => r.living[t] > 0).map((r) => (100 * r.kinds[t]) / r.living[t]))])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
