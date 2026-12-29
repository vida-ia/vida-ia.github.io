/** Preregistered analysis: needs seeds 85001 to 85150 of runs/085; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['plain', 'placed', 'aligned'] as const;
type PerArm<T> = Record<(typeof ARMS)[number], T>;
interface Row {
  seed: number; births: PerArm<number>; living: PerArm<number>; sterile: PerArm<number | null>; length: PerArm<number | null>;
  duels: Record<'alignedPlaced' | 'alignedPlain' | 'placedPlain' | 'control', number | null>;
}
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/085/${85_001 + i}.json`), 'utf8')));
/** All the futures alive and all the duels finished. */
const valid = rows.filter((r) => ARMS.every((a) => r.living[a] > 0) && Object.values(r.duels).every((d) => d !== null));
/** Worlds above zero, without the ties. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length), equivalence: equivalenceP(wins, decided.length, 0.2) };
};
const duel = (key: keyof Row['duels']) => above(valid.map((r) => r.duels[key]! - 0.5));
const middle = (measure: (r: Row, a: (typeof ARMS)[number]) => number) => Object.fromEntries(ARMS.map((a) => [a, median(valid.map((r) => measure(r, a)))]));
const summary = {
  valid: valid.length,
  control: duel('control'),
  main1: duel('alignedPlain'),
  main2: duel('alignedPlaced'),
  main3: above(valid.map((r) => r.sterile.placed! - r.sterile.aligned!)),
  secondary: {
    placedPlain: duel('placedPlain'),
    sterile: middle((r, a) => r.sterile[a]!),
    births: middle((r, a) => r.births[a] / r.births.plain),
    living: middle((r, a) => r.living[a]),
    length: middle((r, a) => r.length[a]!),
    alignedLonger: above(valid.map((r) => r.length.aligned! - r.length.placed!)),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
