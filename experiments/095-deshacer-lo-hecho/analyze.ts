/** Preregistered analysis: needs seeds 95001 to 95200 of runs/095; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Duel = 'control' | 'mixedStart' | 'plainStart' | 'mixedPlain' | 'mixedEarly' | 'plainEarly' | 'fertileStart';
interface Row {
  seed: number; births: Record<'plain' | 'mixed', number>; living: Record<'plain' | 'mixed', number>;
  sterile: Record<'start' | 'plain' | 'mixed', number | null>; length: Record<'plain' | 'mixed', number | null>;
  duels: Record<Duel, number | null>;
}
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/095/${95_001 + i}.json`), 'utf8')));
/** A clear improvement on what the population was. */
const CLEAR = 0.75;
/** A future that dies out has lost against the population it came from. */
const against = (r: Row, arm: 'plain' | 'mixed') => (r.living[arm] === 0 ? 0 : r.duels[`${arm}Start`]);
/** The starting population was alive, and both comparisons with it finished. */
const valid = rows.filter((r) => r.duels.control !== null && against(r, 'plain') !== null && against(r, 'mixed') !== null);
/** Worlds above one half, without the ties. */
const above = (values: (number | null)[]) => {
  const decided = values.filter((v): v is number => v !== null && v !== 0.5);
  const wins = decided.filter((v) => v > 0.5).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length), equivalence: equivalenceP(wins, decided.length, 0.15) };
};
const clear = (r: Row, arm: 'plain' | 'mixed') => against(r, arm)! >= CLEAR;
const onlyPlain = valid.filter((r) => clear(r, 'plain') && !clear(r, 'mixed')).length;
const onlyMixed = valid.filter((r) => clear(r, 'mixed') && !clear(r, 'plain')).length;
const numbers = (values: (number | null)[]) => values.filter((v): v is number => v !== null);
const summary = {
  valid: valid.length,
  extinct: { plain: valid.filter((r) => r.living.plain === 0).length, mixed: valid.filter((r) => r.living.mixed === 0).length },
  control: above(valid.map((r) => r.duels.control)),
  main1: above(valid.map((r) => against(r, 'mixed'))),
  main2: { onlyPlain, onlyMixed, p: binomialP(onlyPlain, onlyPlain + onlyMixed) },
  secondary: {
    plainStart: above(valid.map((r) => against(r, 'plain'))),
    clear: { plain: valid.filter((r) => clear(r, 'plain')).length, mixed: valid.filter((r) => clear(r, 'mixed')).length },
    /** Same threshold on the other side: what the population was wins clearly. */
    clearlyWorse: { plain: valid.filter((r) => against(r, 'plain')! <= 1 - CLEAR).length, mixed: valid.filter((r) => against(r, 'mixed')! <= 1 - CLEAR).length },
    mixedPlain: above(valid.map((r) => r.duels.mixedPlain)),
    mixedEarly: above(valid.map((r) => r.duels.mixedEarly)),
    plainEarly: above(valid.map((r) => r.duels.plainEarly)),
    fertileStart: above(valid.map((r) => r.duels.fertileStart)),
    medianEarly: { plain: median(numbers(valid.map((r) => r.duels.plainEarly))), mixed: median(numbers(valid.map((r) => r.duels.mixedEarly))) },
    sterile: Object.fromEntries((['start', 'plain', 'mixed'] as const).map((a) => [a, median(numbers(valid.map((r) => r.sterile[a])))])),
    length: Object.fromEntries((['plain', 'mixed'] as const).map((a) => [a, median(numbers(valid.map((r) => r.length[a])))])),
    births: median(valid.map((r) => r.births.mixed / r.births.plain)),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
