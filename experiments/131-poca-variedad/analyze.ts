/** Preregistered analysis: needs seeds 131001 to 131300 of runs/131; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half that mixes and of the half that does not. */
type Look = [mixers: number, others: number];
const VARIETY = ['few', 'more', 'varied'] as const;
type Variety = (typeof VARIETY)[number];
const HEALTH = ['healthy', 'high', 'strong'] as const;
type Health = (typeof HEALTH)[number];
type First = Record<Variety, Record<Health, Look[][]>>;
interface Row { seed: number; living: number; first: First | null }
/** Ticks of the looks, as in run.ts; the tests use the second. */
const LOOKS = [250, 500, 1_000, 3_000];
const MAIN = 1;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/131/${131_001 + i}.json`), 'utf8')));
/** Share of the living that mix, averaged over the games with someone alive; null if there are none. */
const share = (games: Look[][], look: number) => {
  const some = games.map((g) => g[look]).filter(([mixers, others]) => mixers + others > 0);
  return some.length === 0 ? null : some.reduce((sum, [mixers, others]) => sum + mixers / (mixers + others), 0) / some.length;
};
const valid = rows.flatMap(({ first }) => (first && (['few', 'more'] as const).every((v) => (['healthy', 'high'] as const)
  .every((h) => share(first[v][h], MAIN) !== null)) ? [first] : []));
/** Differences that only rounding makes do not count, nor worlds without games. */
const above = (values: (number | null)[]) => {
  const decided = values.filter((v): v is number => v !== null && Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const minus = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);
/** How much better mixing does with the first variety than with the second. */
const gap = (f: First, h: Health, a: Variety, b: Variety, look = MAIN) => minus(share(f[a][h], look), share(f[b][h], look));
const summary = {
  valid: valid.length,
  control: above(valid.map((f) => minus(share(f.varied.strong, MAIN), 0.5))),
  main1: above(valid.map((f) => gap(f, 'high', 'few', 'more'))),
  main2: above(valid.map((f) => minus(gap(f, 'high', 'few', 'more'), gap(f, 'healthy', 'few', 'more')))),
  secondary: Object.fromEntries(HEALTH.map((h) => [h, LOOKS.map((ticks, look) => ({
    ticks,
    fewMore: above(valid.map((f) => gap(f, h, 'few', 'more', look))),
    fewVaried: above(valid.map((f) => gap(f, h, 'few', 'varied', look))),
    mixers: Object.fromEntries(VARIETY.map((v) => {
      const shares = valid.map((f) => share(f[v][h], look)).filter((s) => s !== null);
      return [v, {
        worlds: shares.length, win: shares.filter((s) => s > 0.5).length, median: median(shares),
        empty: valid.flatMap((f) => f[v][h]).filter((g) => g[look][0] + g[look][1] === 0).length,
      }];
    })),
  }))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
