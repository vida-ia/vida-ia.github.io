import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { Rng } from '../src/sim/rng.ts';
import { World } from '../src/sim/world.ts';
import { baseline, energyBalance } from './helpers.ts';

for (const seed of [1, 2, 3, 4, 5]) {
  test(`energy is conserved, seed ${seed}`, () => {
    const rng = new Rng(seed);
    const random = Array.from({ length: 100 }, () =>
      Uint8Array.from({ length: 3 * (1 + rng.below(256)) }, () => rng.below(256)));
    // Ancestors keep the world populated after most random genomes starve.
    const config = { ...baseline, width: 32, height: 32, packetsPerTick: 25, byteMutationRate: 0.02 };
    const world = new World(config, seed, [...random, ...Array(20).fill(ANCESTOR)]);
    for (let i = 0; i < 2000; i++) {
      world.step();
      if (energyBalance(world) !== 0) assert.fail(`unbalanced at tick ${world.tick}`);
      if (world.organisms().some((o) => o.energy <= 0)) assert.fail(`bad energy at tick ${world.tick}`);
    }
    assert.ok(world.totals.births > 100);
    assert.ok(world.totals.stolen > 0);
  });
}
