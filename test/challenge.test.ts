import assert from 'node:assert/strict';
import { test } from 'node:test';
import { challenge } from '../experiments/challenge.ts';
import { FOUNDERS } from '../experiments/founders.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { baseline } from './helpers.ts';

const small = { ...baseline, width: 32, height: 32, packetsPerTick: 25 };
const NOP = assemble([[OP.NOP]]);
const { plain, armed, sighted } = FOUNDERS;
const times = { settle: 500, ticks: 500 };

test('a broken group disappears and thieves are counted apart', () => {
  const r = challenge(small, 1, [plain], [NOP], [armed], times);
  assert.equal(r.y, 0);
  assert.ok(r.x > 0);
  assert.ok(r.stolenShare > 0);
  assert.equal(challenge(small, 1, [plain], [plain], [sighted], times).stolenShare, 0);
});

test('identical groups tie on average', () => {
  const shares = Array.from({ length: 60 }, (_, seed) => {
    const { x, y } = challenge(small, seed, [plain], [plain], [armed], times);
    return x / (x + y);
  });
  const mean = shares.reduce((a, b) => a + b) / shares.length;
  assert.ok(mean > 0.4 && mean < 0.6, String(mean));
});

test('the world is the same until the thieves arrive', () => {
  const before = { settle: 500, ticks: 0 };
  const [a, b] = [armed, sighted].map((thief) => challenge(small, 7, [plain], [sighted], [thief], before));
  assert.deepEqual(a, b);
  assert.ok(a.thieves > 0);
});
