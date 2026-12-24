/** Preregistered analysis: needs the 60 worlds of runs/022 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const CONDITIONS = ['theft', 'harmless', 'theftMutating', 'harmlessMutating'] as const;
type Condition = typeof CONDITIONS[number];
type World = { seed: number } & Record<Condition, { skittish: number; frozen: number; theft: number }>;

const worlds: World[] = Array.from({ length: 60 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/022/${22001 + i}.json`), 'utf8')));
const share = (w: World, c: Condition) => {
  const total = w[c].skittish + w[c].frozen;
  if (total === 0) throw new Error(`everyone died, ${w.seed} ${c}`);
  return w[c].skittish / total;
};
function majority(differences: number[]) {
  const decided = differences.filter((d) => d !== 0);
  const higher = decided.filter((d) => d > 0).length;
  return { higher, of: decided.length, p: binomialP(higher, decided.length) };
}
const summary = {
  theftOverHalf: majority(worlds.map((w) => share(w, 'theft') - 0.5)),
  theftOverHarmless: majority(worlds.map((w) => share(w, 'theft') - share(w, 'harmless'))),
  conditions: Object.fromEntries(CONDITIONS.map((c) => [c, {
    medianShare: median(worlds.map((w) => share(w, c))), overHalf: majority(worlds.map((w) => share(w, c) - 0.5)),
    medianTheft: median(worlds.map((w) => w[c].theft)),
  }])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds })}\n`);
