/** Preregistered analysis: needs the 140 pairs of runs/017 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Arm { totalTheft: number; finalTheft: number; trials: { armed: number; control: number }[] }
interface Pair { seed: number; theft: Arm; harmless: Arm }
const VIABLE = 800;

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const control = (arm: Arm) => mean(arm.trials.map((t) => t.control));
const left = (arm: Arm) => mean(arm.trials.map((t) => t.armed));
const resistance = (arm: Arm) => mean(arm.trials.map((t) => t.armed / t.control));
/** A population that died alone in some trial is not viable, whatever its mean. */
const viable = (arm: Arm) => control(arm) >= VIABLE && arm.trials.every((t) => t.control > 0);

const pairs: Pair[] = Array.from({ length: 140 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/017/${17001 + i}.json`), 'utf8')));
const evaluable = pairs.filter((p) => viable(p.theft) && viable(p.harmless));

function contrast(list: Pair[], value: (arm: Arm) => number) {
  const decided = list.filter((p) => value(p.theft) !== value(p.harmless));
  const higher = decided.filter((p) => value(p.theft) > value(p.harmless)).length;
  return {
    higher, of: decided.length, p: binomialP(higher, decided.length),
    medianWith: median(list.map((p) => value(p.theft))), medianWithout: median(list.map((p) => value(p.harmless))),
  };
}
const sides = (list: Pair[], test: (arm: Arm) => boolean) =>
  ({ withTheft: list.filter((p) => test(p.theft)).length, withoutTheft: list.filter((p) => test(p.harmless)).length });
const summary = {
  validity: { evaluable: evaluable.length, needed: 80, pressed: evaluable.filter((p) => p.theft.totalTheft >= 0.05).length },
  primary: contrast(evaluable, resistance),
  residentsLeftAllPairs: contrast(pairs, left),
  stagnant: sides(pairs, (arm) => !viable(arm)),
  collapsedEvaluable: sides(evaluable, (arm) => resistance(arm) < 0.2),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, pairs })}\n`);
