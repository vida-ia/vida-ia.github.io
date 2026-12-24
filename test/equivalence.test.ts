import assert from 'node:assert/strict';
import { test } from 'node:test';
import { equivalenceP, power } from '../experiments/equivalence.ts';
import { binomialP } from '../experiments/stats.ts';

const close = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

test('equivalence takes the worse of the two exact one-sided tests', () => {
  // 5 of 10 against a true share of 0.7: P(X <= 5) = 0.1502683326
  close(equivalenceP(5, 10, 0.2), 0.1502683326);
  close(equivalenceP(4, 10, 0.2), equivalenceP(6, 10, 0.2));
});

test('an even split is evidence of a small effect only with enough worlds', () => {
  assert.ok(equivalenceP(10, 20, 0.15) > 0.05);
  assert.ok(equivalenceP(100, 200, 0.15) < 0.001);
  assert.ok(equivalenceP(130, 200, 0.15) > 0.4);
});

test('equivalence refuses a margin that means nothing', () => {
  for (const margin of [0, 0.5, -0.1]) assert.throws(() => equivalenceP(5, 10, margin), /margin/);
});

test('power is the chance of reaching the threshold', () => {
  const reached = (wins: number) => binomialP(wins, 90) < 0.025;
  assert.equal(Math.round(100 * power(90, 0.6, reached)), 30);
  assert.equal(Math.round(100 * power(90, 0.7, reached)), 93);
  close(power(90, 0.5, () => true), 1);
});
