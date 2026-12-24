import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PROGRAMS } from '../experiments/026-precio-del-reflejo/programs.ts';
import { PROGRAMS as SHORTER } from '../experiments/027-reflejo-corto/programs.ts';
import { stockedWorld } from '../experiments/stocked.ts';
import { withoutMutation } from '../src/sim/config.ts';
import { World } from '../src/sim/world.ts';
import { baseline, quiet } from './helpers.ts';

test('the padding is never executed and only makes births dearer', () => {
  const { armed, padded, skittish, brisk } = PROGRAMS;
  assert.deepEqual([armed, padded, skittish, brisk].map((g) => g.length / 3), [15, 26, 26, 26]);
  const config = withoutMutation(baseline);
  // Longer genomes use up more random draws at birth, so worlds can only be compared until the first one.
  const firstBirth = (genome: Uint8Array, reproduceBaseCost: number) => {
    const world = stockedWorld({ ...config, reproduceBaseCost, founders: 1 }, 5, genome);
    const [mother] = world.organisms();
    while (world.totals.births === 0) world.act(mother);
    return { energy: mother.energy, cell: mother.cell, dissipated: world.totals.dissipated };
  };
  // Making up for the length in the base cost leaves no other difference.
  assert.deepEqual(firstBirth(padded, 0), firstBirth(armed, 11));
  assert.notDeepEqual(firstBirth(padded, 10), firstBirth(armed, 10));
  const world = stockedWorld({ ...config, width: 32, height: 32, packetsPerTick: 25, founders: 20 }, 5, padded);
  for (let i = 0; i < 2000; i++) {
    world.step();
    for (const o of world.organisms()) assert.ok(o.pc < 15);
  }
  assert.ok(world.totals.births > 100);
});

test('the short reflex skips its meal and moves after losing energy at once', () => {
  const next = (loss: number) => {
    const world = stockedWorld({ ...withoutMutation(baseline), founders: 1, founderEnergy: 100 }, 5, SHORTER.short);
    const [o] = world.organisms();
    // Eats, wanders and is about to start its second loop.
    world.act(o);
    world.act(o);
    assert.equal(o.pc, 16);
    o.energy -= loss;
    world.act(o);
    return o.pc;
  };
  assert.equal(next(0), 9);
  assert.equal(next(40), 16);
});

test('without a price for length, padding changes nothing until the first birth', () => {
  const { armed, padded } = PROGRAMS;
  const firstBirth = (genome: Uint8Array, rules: object) => {
    const world = stockedWorld({ ...withoutMutation(baseline), founders: 1, ...rules }, 5, genome);
    const [mother] = world.organisms();
    while (world.totals.births === 0) world.act(mother);
    return { energy: mother.energy, dissipated: world.totals.dissipated };
  };
  const free = { lengthCost: 0, reproduceBaseCost: 25 };
  assert.deepEqual(firstBirth(padded, free), firstBirth(armed, free));
  // For the armed founder nothing changes: 25 is what it pays under the usual rules.
  assert.deepEqual(firstBirth(armed, free), firstBirth(armed, {}));
  assert.deepEqual(firstBirth(padded, { lengthCost: 1 }), firstBirth(padded, {}));
});

test('an experiment can stop upkeep from growing with length', () => {
  const upkeep = (instructions: number, changes: Partial<typeof quiet>) => {
    const world = new World({ ...quiet, ...changes }, 1, []);
    const organism = world.place(new Uint8Array(instructions * 3), 0, 100, 0);
    world.act(organism);
    return 100 - organism.energy;
  };
  assert.deepEqual([32, 33, 256].map((n) => upkeep(n, {})), [2, 3, 9]);
  assert.deepEqual([32, 33, 256].map((n) => upkeep(n, { upkeepStep: 256 })), [2, 2, 2]);
});
