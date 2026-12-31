/** Preregistered analysis: needs seeds 135001 to 135300 of runs/135; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the family and of all the others. */
type Look = [family: number, others: number];
/** From when the family is common: its different programs, the copies of the most common one, the parasites, those that know the family, and the looks, the first at that moment. */
interface Life { tick: number; kinds: number; most: number; keys: number; know: number; looks: Look[] }
const WAYS = ['own', 'alike', 'ownForgotten', 'alikeForgotten'] as const;
type Way = (typeof WAYS)[number];
/** The same game in the four ways; null if the family never became common. */
type Game = Record<Way, Life> | null;
interface First { times: number; others: number; games: Game[] }
interface Row { seed: number; living: number; first: First | null }
/** Ticks since the family is common, as in run.ts; the tests use the third. */
const LOOKS = [0, 250, 500, 1_000];
const MAIN = 2;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/135/${135_001 + i}.json`), 'utf8')));
const all = rows.flatMap(({ first }) => (first ? [first] : []));
const share = ([family, others]: Look) => (family + others > 0 ? family / (family + others) : null);
/** A sum of the shares of the world that the family has in each way, on average over the games with someone alive in all of them; null if there are none. */
const blend = (f: First, weights: Partial<Record<Way, number>>, look = MAIN) => {
  const some = f.games.flatMap((g) => {
    if (g === null) return [];
    let sum = 0;
    for (const way of WAYS) {
      const value = share(g[way].looks[look]);
      if (value === null) return [];
      sum += (weights[way] ?? 0) * value;
    }
    return [sum];
  });
  return some.length === 0 ? null : some.reduce((a, b) => a + b, 0) / some.length;
};
/** Differences that only rounding makes do not count, nor worlds without games. */
const above = (values: (number | null)[]) => {
  const decided = values.filter((v): v is number => v !== null && Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const test = (weights: Partial<Record<Way, number>>, look = MAIN) => above(all.map((f) => blend(f, weights, look)));
const games = all.flatMap((f) => f.games).filter((g) => g !== null);
const summary = {
  worlds: all.length,
  valid: all.filter((f) => blend(f, {}) !== null).length,
  /** As in experiment 134: a varied family does better than one made alike. */
  control: test({ own: 1, alike: -1 }),
  /** The same once the parasites have forgotten the family. */
  main1: test({ ownForgotten: 1, alikeForgotten: -1 }),
  /** Being forgotten helps the family made alike. */
  main2: test({ alikeForgotten: 1, alike: -1 }),
  secondary: {
    games: games.length, of: all.length * all[0].games.length, kinds: median(games.map((g) => g.own.kinds)),
    parasites: median(games.map((g) => g.own.keys)), know: median(games.map((g) => g.own.know / g.own.keys)),
    looks: LOOKS.map((ticks, look) => ({
      ticks,
      variety: test({ own: 1, alike: -1 }, look), varietyForgotten: test({ ownForgotten: 1, alikeForgotten: -1 }, look),
      forgetAlike: test({ alikeForgotten: 1, alike: -1 }, look), forgetOwn: test({ ownForgotten: 1, own: -1 }, look),
      /** Variety helps less once forgotten. */
      less: test({ own: 1, alike: -1, ownForgotten: -1, alikeForgotten: 1 }, look),
      ...Object.fromEntries(WAYS.map((way) => {
        const lives = games.map((g) => g[way].looks).filter((l) => share(l[look]) !== null);
        return [way, {
          games: lives.length, median: median(lives.map((l) => share(l[look])!)),
          up: lives.filter((l) => share(l[look])! > share(l[0])!).length, gone: lives.filter((l) => l[look][0] === 0).length,
        }];
      })),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
