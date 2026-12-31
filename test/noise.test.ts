import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseConfig, withoutMutation } from '../src/sim/config.ts';
import type { Genome } from '../src/sim/genome.ts';
import { mix, noise } from '../src/sim/mixing.ts';
import { Rng } from '../src/sim/rng.ts';
import { World } from '../src/sim/world.ts';

const seeds = Array.from({ length: 300 }, (_, i) => i);
const raw = JSON.parse(readFileSync(new URL('../experiments/baseline.json', import.meta.url), 'utf8'));
const at = (g: Genome, i: number) => Buffer.from(g.subarray(i * 3, i * 3 + 3)).toString('hex');

test('noise changes the very instructions that mixing changed, into others that are not those of the mother', () => {
  // They share every other instruction, so a block changes only some of those in it.
  const parent = Uint8Array.from({ length: 30 }, (_, i) => i);
  const partner = Uint8Array.from({ length: 30 }, (_, i) => (Math.floor(i / 3) % 2 ? i : 200 + i));
  let borrowed = 0;
  let changed = 0;
  for (const seed of seeds) {
    const mixed = mix(parent, partner, new Rng(seed));
    const child = noise(parent, mixed, new Rng(seed + 1_000));
    assert.equal(child.length, parent.length);
    for (let i = 0; i < 10; i++) {
      assert.equal(at(child, i) !== at(parent, i), at(mixed, i) !== at(parent, i));
      if (at(mixed, i) === at(parent, i)) continue;
      changed++;
      if (at(child, i) === at(mixed, i)) borrowed++;
    }
  }
  assert.ok(changed > 300);
  assert.ok(borrowed < changed / 100);
});

test('only the children of odd parents get noise, and only when asked', () => {
  const quiet = { ...withoutMutation(parseConfig(raw)), width: 5, height: 5, packetsPerTick: 0, mixRate: 1 };
  // Always tries to reproduce to the north; the neighbours differ in the last three instructions.
  const own: Genome = Uint8Array.from([1, 0, 1, 15, 0, 0, 9, 3, 0, 10, 4, 0, 11, 5, 0]);
  const other: Genome = Uint8Array.from([...own.subarray(0, 6), 12, 1, 0, 13, 1, 0, 14, 1, 0]);
  const strangers = (founder: number, extra: object) => seeds.filter((seed) => {
    const world = new World({ ...quiet, ...extra }, seed, []);
    const parent = world.place(own, 12, 200, founder);
    for (const cell of [11, 13, 17]) world.place(other, cell, 200, founder);
    world.act(parent);
    const child = world.organismAt(7)!.genome;
    return [0, 1, 2, 3, 4].some((i) => at(child, i) !== at(own, i) && at(child, i) !== at(other, i));
  }).length;
  assert.equal(strangers(1, {}), 0);
  assert.equal(strangers(0, { oddNoise: true }), 0);
  assert.ok(strangers(1, { oddNoise: true }) > 100);
  assert.throws(() => parseConfig({ ...raw, oddNoise: true }), /unknown config key: oddNoise/);
});
