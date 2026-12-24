import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Rng } from '../src/sim/rng.ts';

const take = (seed: number, n: number) => {
  const rng = new Rng(seed);
  return Array.from({ length: n }, () => rng.nextU32());
};

test('same seed gives same sequence', () => {
  assert.deepEqual(take(42, 1000), take(42, 1000));
  assert.notDeepEqual(take(42, 1000), take(43, 1000));
});

test('below stays in range and covers it', () => {
  const rng = new Rng(7);
  const seen = new Set(Array.from({ length: 10_000 }, () => rng.below(5)));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4]);
});

test('chance handles extremes', () => {
  const rng = new Rng(7);
  for (let i = 0; i < 1000; i++) {
    assert.equal(rng.chance(0), false);
    assert.equal(rng.chance(1), true);
  }
});

test('sequence is pinned, so recorded experiments stay reproducible', () => {
  assert.deepEqual(take(42, 5), [1959603763, 2423114712, 2466933512, 4144396390, 3569536208]);
});

test('chance matches its probability', () => {
  const rng = new Rng(7);
  let hits = 0;
  for (let i = 0; i < 100_000; i++) if (rng.chance(0.02)) hits++;
  assert.ok(hits > 1800 && hits < 2200, String(hits));
});
