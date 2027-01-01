import assert from 'node:assert/strict';
import { test } from 'node:test';
import { binomialP, fisherP, bootstrapInterval, median, permutationP, signFlipP, superiority, spearman } from '../experiments/stats.ts';
import { Rng } from '../src/sim/rng.ts';

test('superiority counts wins and half of the ties', () => {
  assert.equal(superiority([3, 4], [1, 2]), 1);
  assert.equal(superiority([1, 2], [3, 4]), 0);
  assert.equal(superiority([1, 2], [1, 2]), 0.5);
  assert.equal(superiority([2, 5, 5], [2, 9]), 2.5 / 6);
});

test('median', () => {
  assert.equal(median([9, 1, 5]), 5);
  assert.equal(median([10, 1, 2, 3]), 2.5);
});

test('permutation p matches the exact value', () => {
  // Complete separation of 4 vs 4: 2 of 70 splits are as extreme.
  const p = permutationP([5, 6, 7, 8], [1, 2, 3, 4], 100_000, new Rng(1));
  assert.ok(Math.abs(p - 2 / 70) < 0.003, String(p));
  assert.equal(permutationP([1, 1], [1, 1], 100, new Rng(1)), 1);
});

test('permutation test keeps its false positive rate', () => {
  const rng = new Rng(2);
  const draw = () => Array.from({ length: 15 }, () => rng.below(1_000_000));
  let hits = 0;
  for (let i = 0; i < 1000; i++) if (permutationP(draw(), draw(), 200, rng) < 0.05) hits++;
  assert.ok(hits > 25 && hits < 75, String(hits));
});

test('bootstrap interval brackets the estimate', () => {
  const rng = new Rng(3);
  const a = Array.from({ length: 40 }, () => rng.below(100) + 20);
  const b = Array.from({ length: 40 }, () => rng.below(100));
  const [low, high] = bootstrapInterval(a, b, 2000, rng);
  const estimate = superiority(a, b);
  assert.ok(low < estimate && estimate < high);
  assert.ok(high - low > 0.1 && high - low < 0.4);
});

test('binomial p is exact and two-sided', () => {
  const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual}`);
  near(binomialP(10, 10), 2 / 1024);
  near(binomialP(0, 10), 2 / 1024);
  near(binomialP(5, 10), 1);
  near(binomialP(8, 10), 112 / 1024);
  assert.ok(binomialP(28, 40) < 0.0167 && binomialP(27, 40) > 0.0167);
});

test('fisherP matches known two-sided values and is symmetric', () => {
  // Lady tasting tea: 3 of 4 against 1 of 4 gives 34/70.
  assert.ok(Math.abs(fisherP(3, 4, 1, 4) - 34 / 70) < 1e-12);
  assert.ok(Math.abs(fisherP(4, 4, 0, 4) - 2 / 70) < 1e-12);
  assert.ok(Math.abs(fisherP(4, 40, 0, 80) - fisherP(0, 80, 4, 40)) < 1e-12);
  assert.ok(Math.abs(fisherP(0, 80, 0, 120) - 1) < 1e-12);
});

test('spearman follows ranks and shares them in ties', () => {
  assert.equal(spearman([1, 2, 3, 40], [2, 4, 9, 10]), 1);
  assert.equal(spearman([1, 2, 3], [9, 5, 1]), -1);
  assert.ok(Math.abs(spearman([1, 2, 2, 3], [1, 2, 3, 4]) - 0.9486832980505138) < 1e-12);
});

test('signFlipP is two-sided, exact in small cases and keeps its false positive rate', () => {
  // All of one sign: only the two extreme choices of signs of 2 ** 6 get that far.
  assert.ok(Math.abs(signFlipP([1, 2, 3, 4, 5, 6], 20_000, new Rng(1)) - 2 / 64) < 0.005);
  assert.ok(signFlipP([-1, 1, -2, 2], 1_000, new Rng(2)) > 0.99);
  const rng = new Rng(3);
  const normal = () => Array.from({ length: 12 }, () => rng.below(1_000) / 1_000).reduce((a, b) => a + b) - 6;
  let hits = 0;
  for (let i = 0; i < 400; i++) if (signFlipP(Array.from({ length: 20 }, normal), 200, rng) < 0.05) hits++;
  assert.ok(hits / 400 > 0.02 && hits / 400 < 0.085, String(hits));
});
