/** Preregistered analysis: needs seeds 133001 to 133300 of runs/133; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Descendants of the copies of the program and of all the others. */
type Look = [copies: number, others: number];
const HEALTH = ['healthy', 'middle'] as const;
type Health = (typeof HEALTH)[number];
/** Games by health and by how many founders are copies, in the order of `EVERY`. */
type First = { times: number; others: number; light: Look[][] } & Record<Health, Look[][][]>;
interface Row { seed: number; living: number; first: First | null }
/** One of each so many founders is a copy of the program, as in run.ts. */
const EVERY = [40, 20, 10, 5, 2];
const RARE = 20;
/** Ticks of the looks, as in run.ts; the tests use the second. */
const LOOKS = [250, 500, 1_000, 2_000];
const MAIN = 1;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/133/${133_001 + i}.json`), 'utf8')));
/** Share of the games with someone alive where the program has more of the world than at the start; null if there are none. */
const gains = (games: Look[][], every: number, look: number) => {
  const some = games.map((g) => g[look]).filter(([copies, others]) => copies + others > 0);
  return some.length === 0 ? null : some.filter(([copies, others]) => copies / (copies + others) > 1 / every).length / some.length;
};
const at = (f: First, h: Health, every: number, look = MAIN) => gains(f[h][EVERY.indexOf(every)], every, look);
const valid = rows.flatMap(({ first }) => (first && gains(first.light, RARE, MAIN) !== null
  && HEALTH.every((h) => EVERY.every((every) => at(first, h, every) !== null)) ? [first] : []));
/** Differences that only rounding makes do not count, nor worlds without games. */
const above = (values: (number | null)[]) => {
  const decided = values.filter((v): v is number => v !== null && Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const minus = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);
/** How much the parasites help the program. */
const help = (f: First, every: number, look = MAIN) => minus(at(f, 'middle', every, look), at(f, 'healthy', every, look));
const summary = {
  valid: valid.length,
  control: above(valid.map((f) => minus(gains(f.light, RARE, MAIN), 0.5))),
  /** One in ten does better than one in five, with parasites. */
  main1: above(valid.map((f) => minus(at(f, 'middle', 10), at(f, 'middle', 5)))),
  /** Parasites hurt one in five. */
  main2: above(valid.map((f) => minus(at(f, 'healthy', 5), at(f, 'middle', 5)))),
  /** Parasites help one in twenty. */
  main3: above(valid.map((f) => help(f, 20))),
  secondary: LOOKS.map((ticks, look) => ({
    ticks,
    shares: EVERY.map((every, i) => ({
      every, help: above(valid.map((f) => help(f, every, look))),
      ...Object.fromEntries(HEALTH.map((h) => {
        const some = valid.flatMap((f) => f[h][i].map((g) => g[look])).filter(([copies, others]) => copies + others > 0);
        return [h, {
          games: some.length, up: some.filter(([copies, others]) => copies / (copies + others) > 1 / every).length,
          gone: some.filter(([copies]) => copies === 0).length, median: median(some.map(([copies, others]) => copies / (copies + others))),
        }];
      })),
    })),
    steps: EVERY.slice(1).map((every, i) => ({
      rarer: EVERY[i], commoner: every,
      ...Object.fromEntries(HEALTH.map((h) => [h, above(valid.map((f) => minus(at(f, h, EVERY[i], look), at(f, h, every, look))))])),
    })),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
