import type { Rng } from '../src/sim/rng.ts';

/** Probability that a random value of a exceeds a random value of b; ties count half. */
export function superiority(a: readonly number[], b: readonly number[]): number {
  let wins = 0;
  for (const x of a) for (const y of b) wins += x > y ? 1 : x === y ? 0.5 : 0;
  return wins / (a.length * b.length);
}

export function median(values: readonly number[]): number {
  const sorted = [...values].sort((x, y) => x - y);
  const middle = sorted.length >> 1;
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Two-sided permutation p-value for superiority differing from 0.5. */
export function permutationP(a: readonly number[], b: readonly number[], rounds: number, rng: Rng): number {
  const observed = Math.abs(superiority(a, b) - 0.5);
  const pool = [...a, ...b];
  let extreme = 0;
  for (let round = 0; round < rounds; round++) {
    for (let i = 0; i < a.length; i++) {
      const j = i + rng.below(pool.length - i);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const shuffled = superiority(pool.slice(0, a.length), pool.slice(a.length));
    if (Math.abs(shuffled - 0.5) >= observed - 1e-12) extreme++;
  }
  return (extreme + 1) / (rounds + 1);
}

/** Two-sided p-value for the average of paired differences not being zero: how often random signs get as far. */
export function signFlipP(differences: readonly number[], rounds: number, rng: Rng): number {
  const observed = Math.abs(differences.reduce((sum, d) => sum + d, 0));
  let extreme = 0;
  for (let round = 0; round < rounds; round++) {
    const flipped = differences.reduce((sum, d) => sum + (rng.chance(0.5) ? d : -d), 0);
    if (Math.abs(flipped) >= observed - 1e-12) extreme++;
  }
  return (extreme + 1) / (rounds + 1);
}

/** 95 % percentile bootstrap interval for superiority. */
export function bootstrapInterval(
  a: readonly number[], b: readonly number[], rounds: number, rng: Rng,
): [number, number] {
  const resample = (values: readonly number[]) => values.map(() => values[rng.below(values.length)]);
  const estimates = Array.from({ length: rounds }, () => superiority(resample(a), resample(b))).sort((x, y) => x - y);
  return [estimates[Math.floor(rounds * 0.025)], estimates[Math.ceil(rounds * 0.975) - 1]];
}

/** Exact two-sided binomial p-value against a fair coin. */
export function binomialP(wins: number, n: number): number {
  const extreme = Math.max(wins, n - wins);
  let ways = 1;
  let tail = 0;
  for (let k = 0; k <= n; k++) {
    if (k >= extreme) tail += ways;
    ways = (ways * (n - k)) / (k + 1);
  }
  return Math.min(1, (2 * tail) / 2 ** n);
}

/** Two-sided Fisher exact p-value for a successes of n against b successes of m. */
export function fisherP(a: number, n: number, b: number, m: number): number {
  const total = a + b;
  const low = Math.max(0, total - m);
  const high = Math.min(n, total);
  // Weights relative to the lowest table, so that no large binomial is needed.
  const weights = [1];
  for (let k = low; k < high; k++) {
    weights.push((weights[k - low] * (n - k) * (total - k)) / ((k + 1) * (m - total + k + 1)));
  }
  const observed = weights[a - low] * (1 + 1e-9);
  const sum = weights.reduce((x, y) => x + y, 0);
  return weights.filter((w) => w <= observed).reduce((x, y) => x + y, 0) / sum;
}

/** Rank correlation, with ties sharing their mean rank. */
export function spearman(a: number[], b: number[]): number {
  const ranks = (v: number[]) => v.map((x) => v.filter((y) => y < x).length + v.filter((y) => y === x).length / 2);
  const [x, y] = [ranks(a), ranks(b)];
  const mean = x.reduce((s, v) => s + v, 0) / x.length;
  const cov = (p: number[], q: number[]) => p.reduce((s, v, i) => s + (v - mean) * (q[i] - mean), 0);
  return cov(x, y) / Math.sqrt(cov(x, x) * cov(y, y));
}
