/** Preregistered analysis: needs seeds 137001 to 137300 of runs/137; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the first half and of the other. */
type Look = [first: number, other: number];
const RIVALS = ['like', 'unlike', 'both'] as const;
type Rival = (typeof RIVALS)[number];
const HEALTH = ['healthy', 'high', 'strong'] as const;
type Health = (typeof HEALTH)[number];
type First = Record<Rival, Record<Health, Look[][]>>;
interface Row { seed: number; living: number; first: First | null }
/** Ticks of the looks, as in run.ts; the tests use the third. */
const LOOKS = [250, 500, 1_000, 3_000];
const MAIN = 2;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/137/${137_001 + i}.json`), 'utf8')));
/** Share of the living in the half under study, averaged over the games with someone alive; null if there are none. */
const share = (f: First, r: Rival, h: Health, look = MAIN) => {
  const some = f[r][h].map((g) => g[look]).filter(([first, other]) => first + other > 0);
  return some.length === 0 ? null : some.reduce((sum, [first, other]) => sum + first / (first + other), 0) / some.length;
};
const valid = rows.flatMap(({ first }) => (first && (['like', 'unlike'] as const).every((r) => share(first, r, 'high') !== null) && share(first, 'like', 'healthy') !== null ? [first] : []));
/** Differences that only rounding makes do not count, nor worlds without games. */
const above = (values: (number | null)[]) => {
  const decided = values.filter((v): v is number => v !== null && Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const minus = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);
const summary = {
  valid: valid.length,
  /** Choosing someone alike against not choosing, without parasites. */
  control: above(valid.map((f) => minus(share(f, 'like', 'healthy'), 0.5))),
  /** The same with parasites. */
  main1: above(valid.map((f) => minus(share(f, 'like', 'high'), 0.5))),
  /** Choosing someone unlike against not choosing, with parasites. */
  main2: above(valid.map((f) => minus(share(f, 'unlike', 'high'), 0.5))),
  /** Whether choosing someone alike does better with parasites than without. */
  main3: above(valid.map((f) => minus(share(f, 'like', 'high'), share(f, 'like', 'healthy')))),
  secondary: Object.fromEntries(HEALTH.map((h) => [h, LOOKS.map((ticks, look) => ({
    ticks,
    ...Object.fromEntries(RIVALS.map((r) => {
      const shares = valid.map((f) => share(f, r, h, look));
      return [r, {
        ...above(shares.map((s) => minus(s, 0.5))), median: median(shares.filter((s) => s !== null)),
        empty: valid.flatMap((f) => f[r][h]).filter((g) => g[look][0] + g[look][1] === 0).length,
      }];
    })),
  }))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
