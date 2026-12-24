/** Preregistered analysis: needs the 80 seeds of runs/028 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';
import { CONTRASTS } from './programs.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Result = { a: string; b: string; first: number; second: number };
const worlds: { seed: number; theft: Result[]; harmless: Result[] }[] = Array.from({ length: 80 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/028/${28001 + i}.json`), 'utf8')));

const table = (rules: 'theft' | 'harmless') => CONTRASTS.map(([a, b], i) => {
  const results = worlds.map((w) => w[rules][i]);
  const decided = results.filter((r) => r.first !== r.second);
  const wins = decided.filter((r) => r.first > r.second).length;
  return {
    contrast: `${a} vs ${b}`, wins, of: decided.length, p: binomialP(wins, decided.length),
    medianShare: median(results.map((r) => r.first / (r.first + r.second))),
  };
});
const summary = { theft: table('theft'), harmless: table('harmless') };
console.table(summary.theft);
console.table(summary.harmless);
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds })}\n`);
