import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withinStrata } from '../experiments/151-se-puede-saber-antes/strata.ts';
import { spearman } from '../experiments/stats.ts';
import { Rng } from '../src/sim/rng.ts';

test('a link that is only through what makes the strata alike does not count, and one of its own does', () => {
  const luck = new Rng(3);
  const noise = () => luck.below(1_000) / 1_000;
  const near = Array.from({ length: 300 }, (_, i) => i);
  const follows = near.map((v) => v + 300 * noise());
  const other = near.map((v) => v + 300 * noise());
  assert.ok(spearman(follows, other) > 0.3);
  assert.ok(withinStrata(near, follows, other, 20, 500, new Rng(1)).p > 0.05);
  const own = near.map(noise);
  const linked = own.map((v, i) => near[i] / 100 - v);
  const found = withinStrata(near, own, linked, 20, 500, new Rng(1));
  assert.ok(found.correlation < -0.9 && found.p < 0.01);
});

test('a last stratum with few joins the one before it', () => {
  const near = Array.from({ length: 23 }, (_, i) => i);
  assert.equal(withinStrata(near, near, near, 20, 10, new Rng(1)).strata, 1);
  const more = Array.from({ length: 35 }, (_, i) => i);
  assert.equal(withinStrata(more, more, more, 20, 10, new Rng(1)).strata, 2);
});
