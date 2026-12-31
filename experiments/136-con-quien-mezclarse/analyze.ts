/** Preregistered analysis: needs seeds 136001 to 136300 of runs/136; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the family of the rare program and of all the others. */
type Look = [family: number, others: number];
const WAYS = ['alone', 'family', 'anyone'] as const;
type Way = (typeof WAYS)[number];
const HEALTH = ['healthy', 'high', 'strong'] as const;
type Health = (typeof HEALTH)[number];
type First = { times: number; others: number } & Record<Way, Record<Health, Look[][]>>;
interface Row { seed: number; living: number; first: First | null }
/** Ticks of the looks, as in run.ts; the tests use the third. */
const LOOKS = [250, 500, 1_000, 2_000];
const MAIN = 2;
const START = 1 / 20;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/136/${136_001 + i}.json`), 'utf8')));
const all = rows.flatMap(({ first }) => (first ? [first] : []));
const share = ([family, others]: Look) => family / (family + others);
const alive = (games: Look[][], look: number) => games.map((g) => g[look]).filter(([family, others]) => family + others > 0);
/** Share of the world that the family has, on average over the games with someone alive; null if there are none. */
const mean = (f: First, way: Way, h: Health, look = MAIN) => {
  const some = alive(f[way][h], look);
  return some.length === 0 ? null : some.reduce((sum, l) => sum + share(l), 0) / some.length;
};
const minus = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);
/** How much better the first way does than the second. */
const gap = (f: First, a: Way, b: Way, h: Health, look = MAIN) => minus(mean(f, a, h, look), mean(f, b, h, look));
/** Differences that only rounding makes do not count, nor worlds without games. */
const above = (values: (number | null)[]) => {
  const decided = values.filter((v): v is number => v !== null && Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const valid = all.filter((f) => WAYS.every((way) => (['healthy', 'high'] as const).every((h) => mean(f, way, h) !== null)));
const summary = {
  worlds: all.length,
  valid: valid.length,
  /** With aggressive parasites, mixing with anyone beats not mixing. */
  control: above(valid.map((f) => gap(f, 'anyone', 'alone', 'strong'))),
  /** Mixing with anyone beats not mixing. */
  main1: above(valid.map((f) => gap(f, 'anyone', 'alone', 'high'))),
  /** Mixing with anyone beats mixing within the family. */
  main2: above(valid.map((f) => gap(f, 'anyone', 'family', 'high'))),
  /** That matters more with parasites than without. */
  main3: above(valid.map((f) => minus(gap(f, 'anyone', 'family', 'high'), gap(f, 'anyone', 'family', 'healthy')))),
  secondary: Object.fromEntries(HEALTH.map((h) => [h, LOOKS.map((ticks, look) => ({
    ticks,
    anyoneAlone: above(valid.map((f) => gap(f, 'anyone', 'alone', h, look))),
    anyoneFamily: above(valid.map((f) => gap(f, 'anyone', 'family', h, look))),
    familyAlone: above(valid.map((f) => gap(f, 'family', 'alone', h, look))),
    ...Object.fromEntries(WAYS.map((way) => {
      const some = valid.flatMap((f) => alive(f[way][h], look));
      return [way, {
        games: some.length, mean: some.reduce((sum, l) => sum + share(l), 0) / some.length, median: median(some.map(share)),
        up: some.filter((l) => share(l) > START).length, gone: some.filter(([family]) => family === 0).length,
      }];
    })),
  }))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
