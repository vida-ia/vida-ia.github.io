import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clearHalf } from '../experiments/disaster.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { World } from '../src/sim/world.ts';
import { baseline } from './helpers.ts';

test('a disaster empties half of the columns, side by side, wherever it falls', () => {
  const config = { ...baseline, width: 16, height: 8 };
  const starts = new Set<number>();
  for (let seed = 1; seed <= 40; seed++) {
    const world = new World(config, seed, Array(128).fill(ANCESTOR));
    clearHalf(world);
    const columns = Array.from({ length: 16 }, (_, x) => world.organisms().filter((o) => o.cell % 16 === x).length);
    assert.equal(world.organisms().length, 64);
    assert.ok(columns.every((n) => n === 0 || n === 8));
    const edges = columns.flatMap((n, x) => (n === 0 && columns[(x + 15) % 16] === 8 ? [x] : []));
    assert.equal(edges.length, 1);
    starts.add(edges[0]);
  }
  assert.ok(starts.size > 8);
});
