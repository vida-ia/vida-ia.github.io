import type { Rng } from '../../src/sim/rng.ts';
import { spearman } from '../stats.ts';

/** Rank correlation of a and b among worlds alike in near: the average over groups of about so many, with a two-sided p-value from shuffling a inside each group. */
export function withinStrata(near: readonly number[], a: readonly number[], b: readonly number[], size: number, rounds: number, rng: Rng) {
  const order = near.map((_, i) => i).sort((x, y) => near[x] - near[y] || x - y);
  const groups: number[][] = [];
  for (let i = 0; i < order.length; i += size) groups.push(order.slice(i, i + size));
  if (groups.length > 1 && groups[groups.length - 1].length < size / 2) {
    const few = groups.pop()!;
    groups[groups.length - 1].push(...few);
  }
  const pairs = groups.map((group) => ({ a: group.map((i) => a[i]), b: group.map((i) => b[i]) }));
  const average = (all: { a: number[]; b: number[] }[]) => all.reduce((sum, g) => sum + spearman(g.a, g.b) * g.a.length, 0) / near.length;
  const correlation = average(pairs);
  const shuffled = (values: number[]) => {
    const copy = [...values];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = rng.below(i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  let extreme = 0;
  for (let round = 0; round < rounds; round++) {
    if (Math.abs(average(pairs.map((g) => ({ a: shuffled(g.a), b: g.b })))) >= Math.abs(correlation) - 1e-12) extreme++;
  }
  return { correlation, strata: groups.length, p: (extreme + 1) / (rounds + 1) };
}
