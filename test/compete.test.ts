import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { compete, pickGenomes } from '../src/sim/compete.ts';
import { withoutMutation } from '../src/sim/config.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { Rng } from '../src/sim/rng.ts';
import { baseline } from './helpers.ts';

const small = { ...baseline, width: 32, height: 32, packetsPerTick: 25 };
const NOP = assemble([[OP.NOP]]);

test('pickGenomes samples without repetition when it can', () => {
  const pool = Array.from({ length: 10 }, (_, i) => Uint8Array.of(0, 0, i));
  const picked = pickGenomes(pool, 10, new Rng(1));
  assert.equal(new Set(picked).size, 10);
  assert.notDeepEqual(picked, pool);
  assert.equal(pool[3][2], 3);
  assert.equal(new Set(pickGenomes(pool, 4, new Rng(1))).size, 4);
});

test('pickGenomes repeats when the pool is short and rejects an empty one', () => {
  const picked = pickGenomes([NOP, ANCESTOR], 7, new Rng(1));
  assert.equal(picked.length, 7);
  assert.ok(picked.every((g) => g === NOP || g === ANCESTOR));
  assert.throws(() => pickGenomes([], 1, new Rng(1)), /empty/);
});

test('compete ignores mutation', () => {
  const wild = { ...small, byteMutationRate: 1, insertRate: 1, deleteRate: 1, duplicateRate: 1 };
  const a = Array(10).fill(ANCESTOR);
  assert.deepEqual(compete(wild, 3, a, a, 500), compete(withoutMutation(small), 3, a, a, 500));
});

test('viable beats inert on either side', () => {
  const alive = Array(20).fill(ANCESTOR);
  const inert = Array(20).fill(NOP);
  const first = compete(small, 1, alive, inert, 2000);
  assert.ok(first.a > 0);
  assert.equal(first.b, 0);
  assert.equal(first.ticks, 2000);
  const second = compete(small, 1, inert, alive, 2000);
  assert.equal(second.a, 0);
  assert.ok(second.b > 0);
});

test('compete stops at extinction', () => {
  const result = compete(small, 1, [NOP], [NOP], 2000);
  assert.deepEqual(result, { a: 0, b: 0, ticks: 100 });
});

test('every founder is credited to its own group', () => {
  assert.deepEqual(compete(small, 1, [NOP, NOP, NOP], [NOP, NOP], 1), { a: 3, b: 2, ticks: 1 });
});
