import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseConfig, withoutMutation } from '../src/sim/config.ts';
import { instructionCount } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import { mutate } from '../src/sim/mutation.ts';
import { Rng } from '../src/sim/rng.ts';

const none = withoutMutation(
  parseConfig(JSON.parse(readFileSync(new URL('../experiments/baseline.json', import.meta.url), 'utf8'))),
);
/** Every instruction is distinct, so blocks can be located. */
const numbered = (n: number): Genome => Uint8Array.from({ length: n * 3 }, (_, i) => (i % 3 === 2 ? 1 : Math.floor(i / 3)));
const split = (g: Genome) => Array.from({ length: instructionCount(g) }, (_, i) => [...g.slice(i * 3, i * 3 + 3)].join());
const seeds = Array.from({ length: 200 }, (_, i) => i);

test('no rates returns an equal copy', () => {
  const parent = numbered(20);
  const child = mutate(parent, none, new Rng(1));
  assert.deepEqual(child, parent);
  assert.notEqual(child, parent);
});

test('byte rate 1 changes every byte', () => {
  const parent = numbered(50);
  const child = mutate(parent, { ...none, byteMutationRate: 1 }, new Rng(1));
  assert.equal(child.length, parent.length);
  child.forEach((byte, i) => assert.notEqual(byte, parent[i]));
  assert.deepEqual(parent, numbered(50));
});

test('insert adds one', () => {
  const parent = split(numbered(5));
  const positions = new Set<number>();
  for (const seed of seeds) {
    const child = split(mutate(numbered(5), { ...none, insertRate: 1 }, new Rng(seed)));
    assert.equal(child.length, 6);
    const at = child.findIndex((_, i) => child.toSpliced(i, 1).join('|') === parent.join('|'));
    assert.notEqual(at, -1);
    positions.add(at);
  }
  assert.equal(positions.size, 6, 'covers both ends');
});

test('delete removes one', () => {
  const parent = split(numbered(5));
  const positions = new Set<number>();
  for (const seed of seeds) {
    const child = split(mutate(numbered(5), { ...none, deleteRate: 1 }, new Rng(seed)));
    const at = parent.findIndex((_, i) => parent.toSpliced(i, 1).join('|') === child.join('|'));
    assert.notEqual(at, -1);
    positions.add(at);
  }
  assert.equal(positions.size, 5);
});

test('duplicate copies a contiguous block in place', () => {
  const parent = split(numbered(40));
  const lengths = new Set<number>();
  for (const seed of seeds) {
    const child = split(mutate(numbered(40), { ...none, duplicateRate: 1 }, new Rng(seed)));
    const size = child.length - parent.length;
    assert.ok(size >= 1 && size <= 16);
    lengths.add(size);
    const found = parent.some((_, i) => {
      const end = i + size;
      return end <= parent.length
        && [...parent.slice(0, end), ...parent.slice(i, end), ...parent.slice(end)].join('|') === child.join('|');
    });
    assert.ok(found, `seed ${seed}`);
  }
  assert.ok(lengths.has(1) && lengths.has(16));
});

test('respects limits', () => {
  for (const seed of seeds) {
    assert.equal(instructionCount(mutate(numbered(1), { ...none, deleteRate: 1 }, new Rng(seed))), 1);
    assert.equal(instructionCount(mutate(numbered(256), { ...none, insertRate: 1 }, new Rng(seed))), 256);
    assert.equal(instructionCount(mutate(numbered(256), { ...none, duplicateRate: 1 }, new Rng(seed))), 256);
    assert.ok(instructionCount(mutate(numbered(250), { ...none, duplicateRate: 1 }, new Rng(seed))) <= 256);
  }
});

test('byte mutation can reach any other value', () => {
  const parent = numbered(250);
  const child = mutate(parent, { ...none, byteMutationRate: 1 }, new Rng(1));
  const deltas = new Set(Array.from(child, (byte, i) => (byte - parent[i] + 256) % 256));
  assert.ok(deltas.size > 200, String(deltas.size));
});

test('with keepLength children change as much but stay as long as the parent', () => {
  const rates = { ...none, insertRate: 0.3, deleteRate: 0.3, duplicateRate: 0.3 };
  const [free, kept] = [new Rng(5), new Rng(5)];
  const parent = numbered(20);
  let [longer, shorter] = [0, 0];
  for (let i = 0; i < 2_000; i++) {
    const other = instructionCount(mutate(parent, rates, free));
    const child = mutate(parent, { ...rates, keepLength: true }, kept);
    assert.equal(instructionCount(child), 20);
    if (other > 20) longer++;
    if (other < 20) shorter++;
  }
  assert.ok(longer > 200 && shorter > 200);
  assert.deepEqual(mutate(parent, { ...none, keepLength: true }, new Rng(1)), parent);
  // What only lost one gets a random one, and what only won one loses any of them.
  const lost = mutate(parent, { ...none, deleteRate: 1, keepLength: true }, new Rng(1));
  assert.equal(instructionCount(lost), 20);
  assert.notDeepEqual(lost, parent);
});
