/** Exact probabilities of 0 to n wins when each world is won with probability p. */
function outcomes(n: number, p: number): number[] {
  const chances: number[] = [];
  let logWays = 0;
  for (let k = 0; k <= n; k++) {
    chances.push(Math.exp(logWays + k * Math.log(p) + (n - k) * Math.log(1 - p)));
    logWays += Math.log(n - k) - Math.log(k + 1);
  }
  return chances;
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

/**
 * Exact p-value for "the true share of wins is within margin of one half".
 * A small value supports that any effect is smaller than the margin, which a large binomialP never does.
 */
export function equivalenceP(wins: number, n: number, margin: number): number {
  if (!(margin > 0 && margin < 0.5)) throw new Error('margin must be between 0 and 0.5');
  const notMuchMore = sum(outcomes(n, 0.5 + margin).slice(0, wins + 1));
  const notMuchLess = sum(outcomes(n, 0.5 - margin).slice(wins));
  return Math.min(1, Math.max(notMuchMore, notMuchLess));
}

/** Chance that a test reaches its goal when each of n worlds is won with probability share. */
export function power(n: number, share: number, reached: (wins: number) => boolean): number {
  return sum(outcomes(n, share).filter((_, wins) => reached(wins)));
}
