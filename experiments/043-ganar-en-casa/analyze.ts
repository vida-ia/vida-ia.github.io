/** Preregistered analysis: crosses runs/041 (`opened`) with runs/042, seeds 41001 to 41180; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, permutationP, superiority } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const read = (relative: string) => JSON.parse(readFileSync(path(relative), 'utf8'));
interface Zone { living: number; fromWest: number }
const rows = Array.from({ length: 180 }, (_, i) => {
  const seed = 41_001 + i;
  const { half } = read(`../../runs/041/${seed}-opened.json`);
  const followed = read(`../../runs/042/${seed}.json`);
  if (half.advantage !== followed.half) throw new Error(`the two files of world ${seed} differ`);
  const [a, b]: [Zone, Zone] = followed.history.at(-1).zones;
  const west = (a.fromWest + b.fromWest) / (a.living + b.living);
  return {
    seed, advantage: half.advantage as number,
    defence: Math.min(half.crumbs, 1 - half.feasts), strength: (half.crumbs + half.feasts) as number,
    winner: west >= 0.9 ? 'crumbs' : west <= 0.1 ? 'feasts' : null,
  };
});
type Row = (typeof rows)[number];
/** The chance that a world of the first group exceeds one of the second, and its permutation test. */
const compare = (a: Row[], b: Row[], value: (r: Row) => number) => {
  const [x, y] = [a.map(value), b.map(value)];
  return {
    n: [x.length, y.length], medians: [median(x), median(y)],
    superiority: superiority(x, y), p: permutationP(x, y, 20_000, new Rng(43)),
  };
};
const describe = (group: Row[]) => {
  const both = group.filter((r) => r.winner === null);
  const replaced = group.filter((r) => r.winner !== null);
  const won = (side: string) => replaced.filter((r) => r.winner === side);
  const count = (part: Row[]) => ({ worlds: part.length, replaced: part.filter((r) => r.winner !== null).length });
  return {
    defence: compare(both, replaced, (r) => r.defence),
    strength: compare(won('crumbs'), won('feasts'), (r) => r.strength),
    advantage: compare(both, replaced, (r) => r.advantage),
    bothWinAtHome: count(group.filter((r) => r.defence > 0.5)),
    notBoth: count(group.filter((r) => r.defence <= 0.5)),
    strongerWins: replaced.filter((r) => (r.strength > 1) === (r.winner === 'crumbs')).length,
  };
};
const summary = { split: describe(rows.filter((r) => r.advantage >= 0.3)), neverSplit: describe(rows.filter((r) => r.advantage < 0.3)) };
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
