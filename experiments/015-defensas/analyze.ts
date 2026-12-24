/** Preregistered analysis: needs the 40 pairs of runs/015 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Arm { population: number; finalTheft: number; trials: { armed: number; control: number; stolenShare: number }[] }
const resistance = ({ trials }: Arm) => {
  if (trials.some((t) => t.control === 0)) throw new Error('a control trial lost every resident');
  return trials.reduce((sum, t) => sum + t.armed / t.control, 0) / trials.length;
};
const pairs = Array.from({ length: 40 }, (_, i) => {
  const { seed, theft, harmless }: { seed: number; theft: Arm; harmless: Arm } =
    JSON.parse(readFileSync(path(`../../runs/015/${15001 + i}.json`), 'utf8'));
  return { seed, finalTheft: theft.finalTheft, withTheft: resistance(theft), withoutTheft: resistance(harmless), theft, harmless };
});
const decided = pairs.filter((p) => p.withTheft !== p.withoutTheft);
const higher = decided.filter((p) => p.withTheft > p.withoutTheft).length;
const summary = {
  validity: { stillThieves: pairs.filter((p) => p.finalTheft >= 0.05).length, of: pairs.length },
  higher, of: decided.length, p: binomialP(higher, decided.length),
  medianWithTheft: median(pairs.map((p) => p.withTheft)), medianWithoutTheft: median(pairs.map((p) => p.withoutTheft)),
};
console.log(JSON.stringify(summary));
for (const p of pairs) {
  console.log(p.seed, 'theft', (100 * p.finalTheft).toFixed(1), '| resistance with', p.withTheft.toFixed(2), 'without', p.withoutTheft.toFixed(2));
}
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, pairs }, null, 1)}\n`);
