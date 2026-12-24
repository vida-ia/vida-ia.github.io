/** Preregistered analysis: needs pairs 34001 to 34040 of runs/034; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Measure { crumbs: number; feasts: number; advantage: number; runs: number }
interface Pair { pair: number; different: Measure | null; same: Measure | null }
const pairs: Pair[] = Array.from({ length: 40 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/034/${34_001 + i}.json`), 'utf8')));

const describe = (group: Measure[]) => {
  const decided = group.filter((m) => m.advantage !== 0);
  const positive = decided.filter((m) => m.advantage > 0).length;
  const strong = group.filter((m) => m.crumbs > 0.5 && m.feasts < 0.5).length;
  return {
    pairs: group.length, positive, decided: decided.length, p: binomialP(positive, decided.length),
    bothWinAtHome: strong, pStrong: binomialP(strong, group.length),
    medianAdvantage: median(group.map((m) => m.advantage)),
    medianShare: { crumbs: median(group.map((m) => m.crumbs)), feasts: median(group.map((m) => m.feasts)) },
  };
};
const measured = (key: 'different' | 'same') => pairs.map((p) => p[key]).filter((m) => m !== null);
const summary = { different: describe(measured('different')), same: describe(measured('same')) };
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, pairs })}\n`);
