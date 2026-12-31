/** Preregistered analysis: needs seeds 138001 to 138300 of runs/138; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half that chooses and of the other. */
type Look = [first: number, other: number];
const HEALTH = ['healthy', 'high', 'strong'] as const;
type Kind = (typeof HEALTH)[number] | 'control';
type First = Record<Kind, Look[][]>;
interface Row { seed: number; living: number; first: First | null }
/** Ticks of the looks, as in run.ts; the tests use the third. */
const LOOKS = [250, 500, 1_000, 3_000];
const MAIN = 2;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/138/${138_001 + i}.json`), 'utf8')));
/** Share of the living in the half that chooses, averaged over the games with someone alive; null if there are none. */
const share = (f: First, k: Kind, look = MAIN) => {
  const some = f[k].map((g) => g[look]).filter(([first, other]) => first + other > 0);
  return some.length === 0 ? null : some.reduce((sum, [first, other]) => sum + first / (first + other), 0) / some.length;
};
const valid = rows.flatMap(({ first }) => (first && (['healthy', 'high', 'control'] as const).every((k) => share(first, k) !== null) ? [first] : []));
/** Differences that only rounding makes do not count, nor worlds without games. */
const above = (values: (number | null)[]) => {
  const decided = values.filter((v): v is number => v !== null && Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const minus = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);
const summary = {
  valid: valid.length,
  /** Keeping the most alike beats keeping the first, without parasites. */
  control: above(valid.map((f) => minus(share(f, 'control'), 0.5))),
  /** Avoiding relatives beats keeping the first, with parasites. */
  main1: above(valid.map((f) => minus(share(f, 'high'), 0.5))),
  /** Avoiding relatives does better with parasites than without. */
  main2: above(valid.map((f) => minus(share(f, 'high'), share(f, 'healthy')))),
  secondary: Object.fromEntries([...HEALTH, 'control' as const].map((k) => [k, LOOKS.map((ticks, look) => {
    const shares = valid.map((f) => share(f, k, look));
    return {
      ticks, ...above(shares.map((s) => minus(s, 0.5))), median: median(shares.filter((s) => s !== null)),
      healthy: above(valid.map((f) => minus(share(f, k, look), share(f, 'healthy', look)))),
      empty: valid.flatMap((f) => f[k]).filter((g) => g[look][0] + g[look][1] === 0).length,
    };
  })])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
