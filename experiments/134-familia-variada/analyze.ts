/** Preregistered analysis: needs seeds 134001 to 134300 of runs/134; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the family and of all the others. */
type Look = [family: number, others: number];
/** From when the family is common: its different programs, the copies of the most common one, and the looks, the first at that moment. */
interface Life { tick: number; kinds: number; most: number; looks: Look[] }
/** The same game with the family as it was and with all its programs made alike; null if it never became common. */
type Game = { own: Life; alike: Life } | null;
const HEALTH = ['healthy', 'middle'] as const;
type Health = (typeof HEALTH)[number];
type First = { times: number; others: number } & Record<Health, Game[]>;
interface Row { seed: number; living: number; first: First | null }
/** Ticks since the family is common, as in run.ts; the tests use the third. */
const LOOKS = [0, 250, 500, 1_000];
const MAIN = 2;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/134/${134_001 + i}.json`), 'utf8')));
const all = rows.flatMap(({ first }) => (first ? [first] : []));
const share = ([family, others]: Look) => (family + others > 0 ? family / (family + others) : null);
const mean = (values: number[]) => (values.length === 0 ? null : values.reduce((a, b) => a + b, 0) / values.length);
const minus = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);
/** How much more of the world the family keeps as it was than made alike, on average over the games; null if there are none. */
const variety = (f: First, h: Health, look = MAIN) => mean(f[h].flatMap((g) => (g === null ? [] : minus(share(g.own.looks[look]), share(g.alike.looks[look])) ?? [])));
/** Share of the games where the family made alike loses ground, over a half. */
const falls = (f: First, h: Health) => minus(mean(f[h].flatMap((g) => {
  const change = g && minus(share(g.alike.looks[MAIN]), share(g.alike.looks[0]));
  return change === null ? [] : [change < 0 ? 1 : 0];
})), 0.5);
/** Differences that only rounding makes do not count, nor worlds without games. */
const above = (values: (number | null)[]) => {
  const decided = values.filter((v): v is number => v !== null && Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const summary = {
  worlds: all.length,
  valid: { middle: all.filter((f) => variety(f, 'middle') !== null).length, both: all.filter((f) => variety(f, 'middle') !== null && variety(f, 'healthy') !== null).length },
  control: above(all.map((f) => falls(f, 'middle'))),
  /** A varied family does better than one made alike, with parasites. */
  main1: above(all.map((f) => variety(f, 'middle'))),
  /** Variety helps more with parasites than without. */
  main2: above(all.map((f) => minus(variety(f, 'middle'), variety(f, 'healthy')))),
  secondary: Object.fromEntries(HEALTH.map((h) => {
    const games = all.flatMap((f) => f[h]).filter((g) => g !== null);
    return [h, {
      games: games.length, of: all.length * all[0][h].length, tick: median(games.map((g) => g.own.tick)),
      kinds: median(games.map((g) => g.own.kinds)), most: median(games.map((g) => g.own.most / g.own.looks[0][0])),
      looks: LOOKS.map((ticks, look) => ({
        ticks, better: above(all.map((f) => variety(f, h, look))),
        ...Object.fromEntries((['own', 'alike'] as const).map((w) => {
          const lives = games.map((g) => g[w].looks).filter((l) => share(l[look]) !== null);
          return [w, {
            games: lives.length, median: median(lives.map((l) => share(l[look])!)),
            up: lives.filter((l) => share(l[look])! > share(l[0])!).length, gone: lives.filter((l) => l[look][0] === 0).length,
          }];
        })),
      })),
    }];
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
