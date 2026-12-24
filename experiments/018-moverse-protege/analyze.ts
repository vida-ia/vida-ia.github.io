/** Preregistered analysis: needs the 60 populations of runs/018 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median, spearman } from '../stats.ts';
import type { Traits } from './traits.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Arm = 'none' | 'random' | 'avoid';
type Trials = { armed: number; control: number; pushes: number; exposure: number }[];
type Alive = { population: number; alive: true; traits: Traits[] } & Record<Arm, Trials>;

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const all: (Alive | { population: number; alive: false })[] = Array.from({ length: 60 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/018/${17001 + i}.json`), 'utf8')));
const evaluable = all.filter((p): p is Alive =>
  p.alive && mean(p.none.map((t) => t.control)) >= 800 && p.none.every((t) => t.control > 0));

const resistance = (p: Alive, arm: Arm) => {
  if (p[arm].some((t) => t.control === 0)) throw new Error(`no residents in a control, ${p.population} ${arm}`);
  return mean(p[arm].map((t) => t.armed / t.control));
};
function contrast(a: Arm, b: Arm) {
  const decided = evaluable.filter((p) => resistance(p, a) !== resistance(p, b));
  const higher = decided.filter((p) => resistance(p, a) > resistance(p, b)).length;
  return { higher, of: decided.length, p: binomialP(higher, decided.length) };
}
const describe = (arm: Arm) => {
  const trials = evaluable.flatMap((p) => p[arm]);
  return {
    resistance: median(evaluable.map((p) => resistance(p, arm))),
    lowest: Math.min(...evaluable.map((p) => resistance(p, arm))),
    armed: median(evaluable.map((p) => mean(p[arm].map((t) => t.armed)))),
    control: median(evaluable.map((p) => mean(p[arm].map((t) => t.control)))),
    pushRate: trials.reduce((s, t) => s + t.pushes, 0) / trials.reduce((s, t) => s + t.exposure, 0),
  };
};
const trait = (name: keyof Traits) =>
  spearman(evaluable.map((p) => mean(p.traits.map((t) => t[name]))), evaluable.map((p) => resistance(p, 'none')));
const summary = {
  evaluable: evaluable.length,
  avoidOverNone: contrast('avoid', 'none'),
  avoidOverRandom: contrast('avoid', 'random'),
  randomOverNone: contrast('random', 'none'),
  fleeing: trait('fleeing'), moving: trait('moving'),
  none: describe('none'), random: describe('random'), avoid: describe('avoid'),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, populations: all })}\n`);
