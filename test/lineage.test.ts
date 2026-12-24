import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Genealogy } from '../experiments/lineage.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { World } from '../src/sim/world.ts';
import { baseline } from './helpers.ts';

test('lineages reach a founder and survive pruning', () => {
  const w = new World({ ...baseline, width: 32, height: 32, packetsPerTick: 25 }, 1, Array(20).fill(ANCESTOR));
  const genealogy = new Genealogy();
  genealogy.observe(w);
  while (w.tick < 2500) {
    w.step();
    genealogy.observe(w);
  }
  assert.ok(w.organisms().length > 0);
  for (const o of w.organisms()) {
    const path = genealogy.lineage(o.id);
    assert.equal(path.length, o.generation + 1);
    assert.equal(path[0].parentId, null);
    assert.deepEqual(path[0].genome, ANCESTOR);
    assert.equal(path.at(-1)?.genome, o.genome);
    path.slice(1).forEach((birth, i) => {
      assert.equal(birth.parentId, path[i].id);
      assert.ok(birth.tick > path[i].tick);
    });
  }
});
