/** Preregistered analysis: needs the 80 populations of runs/019 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Enemies = 'armed' | 'harmless';
type Price = 'off' | 'free' | 'paid';
type Trials = { avoiders: number; others: number }[];
type Viable = { population: number; viable: true; resistance: number } & Record<Enemies, Record<Price, Trials>>;

const all: (Viable | { population: number; viable: false })[] = Array.from({ length: 80 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/019/${17061 + i}.json`), 'utf8')));
const viable = all.filter((p): p is Viable => p.viable);

/** Share of avoiders among the residents left, or null if there are none. */
function share(p: Viable, enemies: Enemies, price: Price): number | null {
  const avoiders = p[enemies][price].reduce((s, t) => s + t.avoiders, 0);
  const total = avoiders + p[enemies][price].reduce((s, t) => s + t.others, 0);
  return total === 0 ? null : avoiders / total;
}
function advantages(enemies: Enemies, price: Price) {
  return viable.flatMap((p) => {
    const [a, b] = [share(p, enemies, price), share(p, enemies, 'off')];
    return a === null || b === null ? [] : [{ advantage: a - b, share: a, off: b, resistance: p.resistance }];
  });
}
function contrast(enemies: Enemies, price: Price) {
  const list = advantages(enemies, price);
  const decided = list.filter((v) => v.advantage !== 0);
  const positive = decided.filter((v) => v.advantage > 0).length;
  return {
    populations: list.length, positive, of: decided.length, p: binomialP(positive, decided.length),
    medianShare: median(list.map((v) => v.share)), medianOff: median(list.map((v) => v.off)),
  };
}
const paid = advantages('armed', 'paid');
const split = (test: (r: number) => boolean) => {
  const list = paid.filter((v) => test(v.resistance));
  return { positive: list.filter((v) => v.advantage > 0).length, of: list.length };
};
const summary = {
  viable: viable.length,
  paidArmed: contrast('armed', 'paid'), paidHarmless: contrast('harmless', 'paid'),
  freeArmed: contrast('armed', 'free'), freeHarmless: contrast('harmless', 'free'),
  advantageByResistance: spearman(paid.map((v) => v.advantage), paid.map((v) => v.resistance)),
  paidArmedByResistance: { below02: split((r) => r < 0.2), from02to06: split((r) => r >= 0.2 && r < 0.6), above06: split((r) => r >= 0.6) },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, populations: all })}\n`);
