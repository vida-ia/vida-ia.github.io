/** Preregistered analysis: needs seeds 94001 to 94200 of runs/094; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['plain', 'blind', 'nearest'] as const;
type PerArm<T> = Record<(typeof ARMS)[number], T>;
interface Row {
  seed: number; births: PerArm<number>; living: PerArm<number>; sterile: PerArm<number | null>; length: PerArm<number | null>;
  duels: Record<'nearestBlind' | 'nearestPlain' | 'blindPlain' | 'control', number | null>;
}
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/094/${94_001 + i}.json`), 'utf8')));
/** All the futures alive and all the duels finished. */
const valid = rows.filter((r) => ARMS.every((a) => r.living[a] > 0) && Object.values(r.duels).every((d) => d !== null));
/** Worlds above zero, without the ties. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length), equivalence: equivalenceP(wins, decided.length, 0.15) };
};
const duel = (key: keyof Row['duels']) => above(valid.map((r) => r.duels[key]! - 0.5));
const middle = (measure: (r: Row, a: (typeof ARMS)[number]) => number) => Object.fromEntries(ARMS.map((a) => [a, median(valid.map((r) => measure(r, a)))]));
const summary = {
  valid: valid.length,
  control: duel('control'),
  main1: duel('nearestPlain'),
  main2: duel('nearestBlind'),
  secondary: {
    blindPlain: duel('blindPlain'),
    fewerSterile: above(valid.map((r) => r.sterile.blind! - r.sterile.nearest!)),
    sterile: middle((r, a) => r.sterile[a]!),
    births: middle((r, a) => r.births[a] / r.births.plain),
    living: middle((r, a) => r.living[a]),
    length: middle((r, a) => r.length[a]!),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
