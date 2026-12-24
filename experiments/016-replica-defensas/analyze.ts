/** Preregistered analysis: needs the 60 pairs of runs/016 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Strain = 2030 | 2017;
interface Arm {
  population: number; totalTheft: number; finalTheft: number;
  trials: Record<Strain, { armed: number; control: number }[]>;
}
function resistance(arm: Arm, strain: Strain): number {
  const trials = arm.trials[strain];
  if (trials.some((t) => t.control === 0)) throw new Error('a control trial lost every resident');
  return trials.reduce((sum, t) => sum + t.armed / t.control, 0) / trials.length;
}
const pairs = Array.from({ length: 60 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/016/${16001 + i}.json`), 'utf8')) as { seed: number; theft: Arm; harmless: Arm });

function contrast(strain: Strain) {
  const values = pairs.map((p) => ({ with: resistance(p.theft, strain), without: resistance(p.harmless, strain) }));
  const decided = values.filter((v) => v.with !== v.without);
  const higher = decided.filter((v) => v.with > v.without).length;
  return {
    higher, of: decided.length, p: binomialP(higher, decided.length),
    medianWith: median(values.map((v) => v.with)), medianWithout: median(values.map((v) => v.without)),
  };
}
const pressed = pairs.filter((p) => p.theft.totalTheft >= 0.05);
const summary = {
  validity: { pressed: pressed.length, of: pairs.length, needed: 40 },
  primary: contrast(2030), secondary: contrast(2017),
  pressedButFaded: pressed.filter((p) => p.theft.finalTheft < 0.05).length,
};
console.log(JSON.stringify(summary, null, 1));
for (const p of pairs) {
  const show = (strain: Strain) => `${resistance(p.theft, strain).toFixed(2)}/${resistance(p.harmless, strain).toFixed(2)}`;
  console.log(p.seed, 'theft total', (100 * p.theft.totalTheft).toFixed(1), 'final', (100 * p.theft.finalTheft).toFixed(1), '| 2030', show(2030), '| 2017', show(2017));
}
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, pairs }, null, 1)}\n`);
