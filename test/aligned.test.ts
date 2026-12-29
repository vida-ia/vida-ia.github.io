import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { parseConfig, withoutMutation } from '../src/sim/config.ts';
import { MAX_INSTRUCTIONS, OP } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import { mixAligned } from '../src/sim/mixing.ts';
import { Rng } from '../src/sim/rng.ts';
import { World } from '../src/sim/world.ts';

const seeds = Array.from({ length: 300 }, (_, i) => i);
const hex = (genome: Genome) => Buffer.from(genome).toString('hex');
/** The ancestor with one instruction more before the third. */
const shifted: Genome = Uint8Array.from([...ANCESTOR.subarray(0, 6), OP.ATTACK, 7, 0, ...ANCESTOR.subarray(6)]);

test('mixing with an equal changes nothing', () => {
  for (const seed of seeds) assert.deepEqual(mixAligned(ANCESTOR, ANCESTOR, new Rng(seed)), ANCESTOR);
});

test('one instruction more in the partner is either taken or not, and the rest stays in order', () => {
  for (const [parent, partner] of [[ANCESTOR, shifted], [shifted, ANCESTOR]]) {
    const children = new Set(seeds.map((seed) => hex(mixAligned(parent, partner, new Rng(seed)))));
    assert.deepEqual([...children].sort(), [hex(ANCESTOR), hex(shifted)].sort());
  }
});

test('only changed instructions come from the partner, and neither parent is modified', () => {
  const [parent, partner] = [ANCESTOR.slice(), ANCESTOR.slice()];
  partner[5] = 90;
  partner[29] = 3;
  const before = [hex(parent), hex(partner)];
  const children = new Set(seeds.map((seed) => hex(mixAligned(parent, partner, new Rng(seed)))));
  assert.equal(children.size, 4);
  assert.deepEqual([hex(parent), hex(partner)], before);
});

test('children of programs with nothing in common are whole, never empty nor too long', () => {
  const rng = new Rng(4);
  for (const n of [1, 2, 10, 40, MAX_INSTRUCTIONS]) {
    const [a, b] = [n, MAX_INSTRUCTIONS].map((size): Genome => Uint8Array.from({ length: size * 3 }, () => rng.below(256)));
    for (let i = 0; i < 10; i++) {
      const child = mixAligned(a, b, rng);
      assert.ok(child.length > 0 && child.length % 3 === 0 && child.length <= MAX_INSTRUCTIONS * 3);
    }
  }
});

test('the world aligns only when asked', () => {
  const baseline = parseConfig(JSON.parse(readFileSync(new URL('../experiments/baseline.json', import.meta.url), 'utf8')));
  const quiet = { ...withoutMutation(baseline), width: 5, height: 5, packetsPerTick: 0, mixRate: 1 };
  // Always tries to reproduce to the north; the partner has one instruction more in the middle.
  const own: Genome = Uint8Array.from([1, 0, 1, 15, 0, 0, 9, 3, 0, 10, 4, 0, 11, 5, 0]);
  const other: Genome = Uint8Array.from([...own.subarray(0, 9), 14, 7, 0, ...own.subarray(9)]);
  const children = (aligned: boolean) => new Set(seeds.map((seed) => {
    const world = new World({ ...quiet, ...(aligned ? { mixAligned: true as const } : {}) }, seed, []);
    const parent = world.place(own, 12, 200, 0);
    for (const cell of [11, 13, 17]) world.place(other, cell, 200, 1);
    world.act(parent);
    return hex(world.organismAt(7)!.genome);
  }));
  assert.deepEqual([...children(true)].sort(), [hex(own), hex(other)].sort());
  assert.ok(children(false).size > 2);
});
