import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bestPlace, sow } from '../experiments/031-siembra/sow.ts';
import { FOUNDERS } from '../experiments/founders.ts';
import { stockedWorld } from '../experiments/stocked.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { baseline } from './helpers.ts';

const seeds = Array.from({ length: 20 }, (_, i) => i);

test('the best place leaves sooner after a bite than the original', () => {
  const place = bestPlace(baseline, FOUNDERS.armed, seeds)!;
  assert.ok(place.skittish < place.original);
  assert.equal(place.genomes.original, FOUNDERS.armed);
});

test('there is no place without free registers or without a measurable genome', () => {
  assert.equal(bestPlace(baseline, assemble([0, 1, 2, 3, 4, 5, 6].map((r) => [OP.SET, r, 1] as const)), seeds), null);
  assert.equal(bestPlace(baseline, assemble([[OP.ATTACK, 0]]), seeds), null);
});

test('sowing gives each kind its share of the living and leaves the rest alone', () => {
  const { genomes } = bestPlace(baseline, FOUNDERS.armed, seeds)!;
  for (const share of [undefined, 0.3]) {
    const world = stockedWorld(baseline, 1, FOUNDERS.plain);
    for (let i = 0; i < 100; i++) world.step();
    const living = world.organisms().length;
    const each = Math.round(living * (share ?? 0.05));
    assert.deepEqual(sow(world, genomes, 0, share), { skittish: each, frozen: each, original: each });
    assert.equal(world.organisms().length, living);
    assert.ok(world.organisms().every((o) => (o.founder === -1) === (o.genome === genomes.skittish)));
  }
});
