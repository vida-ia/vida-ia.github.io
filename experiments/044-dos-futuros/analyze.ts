/** Preregistered analysis: needs seeds 44001 to 44180 of runs/044; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { fisherP, median, permutationP, superiority } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Moment { tick: number; living: number; fromWest: number }
interface Row { seed: number; half: { crumbs: number; feasts: number; advantage: number } | null; futures: [Moment[], Moment[]] | null }
const rows: Row[] = Array.from({ length: 180 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/044/${44_001 + i}.json`), 'utf8')));
const winner = (history: Moment[]) => {
  const { living, fromWest } = history.at(-1)!;
  return fromWest >= 0.9 * living ? 'crumbs' : fromWest <= 0.1 * living ? 'feasts' : null;
};
const worlds = rows.filter((r) => r.futures).map(({ seed, half, futures }) => ({
  seed, advantage: half!.advantage, defence: Math.min(half!.crumbs, 1 - half!.feasts), strength: half!.crumbs + half!.feasts,
  ends: futures!.map(winner),
}));
type World = (typeof worlds)[number];
const compare = (a: World[], b: World[], value: (w: World) => number) => {
  const [x, y] = [a.map(value), b.map(value)];
  return {
    n: [x.length, y.length], medians: [median(x), median(y)],
    superiority: superiority(x, y), p: permutationP(x, y, 20_000, new Rng(44)),
  };
};
const relation = (future: number) => {
  const ended = (side: string | null) => worlds.filter((w) => w.ends[future] === side);
  return {
    defence: compare(ended(null), worlds.filter((w) => w.ends[future] !== null), (w) => w.defence),
    strength: compare(ended('crumbs'), ended('feasts'), (w) => w.strength),
  };
};
const count = (a: boolean, b: boolean) => worlds.filter((w) => (w.ends[0] !== null) === a && (w.ends[1] !== null) === b).length;
const table = { bothReplaced: count(true, true), onlyFirst: count(true, false), onlySecond: count(false, true), neither: count(false, false) };
const twice = worlds.filter((w) => w.ends[0] !== null && w.ends[1] !== null);
const first = table.bothReplaced + table.onlyFirst;
const second = table.bothReplaced + table.onlySecond;
const n = worlds.length;
const summary = {
  measurable: rows.filter((r) => r.half).length, split: n,
  first: relation(0), second: relation(1),
  futures: {
    ...table, p: fisherP(table.bothReplaced, first, table.onlySecond, n - first),
    agreement: (table.bothReplaced + table.neither) / n,
    expectedByChance: (first * second + (n - first) * (n - second)) / n ** 2,
    sameWinner: twice.filter((w) => w.ends[0] === w.ends[1]).length,
    crumbsWins: [0, 1].map((i) => twice.filter((w) => w.ends[i] === 'crumbs').length),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
