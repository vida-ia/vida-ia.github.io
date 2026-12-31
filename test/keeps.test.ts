import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseConfig, withoutMutation } from '../src/sim/config.ts';
import type { SimConfig } from '../src/sim/config.ts';
import type { Genome } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';

const raw = JSON.parse(readFileSync(new URL('../experiments/baseline.json', import.meta.url), 'utf8'));
const seeds = Array.from({ length: 300 }, (_, i) => i);

test('each side of the founders keeps the most alike, the least alike or the first one that it meets', () => {
  const quiet = { ...withoutMutation(parseConfig(raw)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: true as const, mixAmong: 12 };
  const program = (padding: number): Genome => Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(padding)]);
  /** How often the partner is the one like the mother. */
  const alike = (founder: number, mixKeeps?: SimConfig['mixKeeps']) => {
    const partners = seeds.map((seed) => {
      const world = new World({ ...quiet, ...(mixKeeps ? { mixKeeps } : {}) }, seed, []);
      const mother = world.place(program(0), 40, 200, founder);
      world.place(program(0), 8, 200, 1);
      world.place(program(16), 72, 200, 1);
      let partner = -1;
      world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, met) => { partner = met.cell; } };
      world.act(mother);
      return partner;
    });
    return partners.filter((cell) => cell === 8).length / partners.length;
  };
  assert.ok(alike(0, ['like', 'unlike']) > 0.98);
  assert.ok(alike(1, ['like', 'unlike']) < 0.02);
  assert.ok(alike(0, ['unlike', 'like']) < 0.02);
  assert.ok(Math.abs(alike(1, ['unlike', 'first']) - 1 / 2) < 0.1);
  assert.equal(alike(0, ['like', 'like']), alike(0));
  assert.throws(() => parseConfig({ ...raw, mixKeeps: ['like', 'like'] }), /unknown config key: mixKeeps/);
  assert.throws(() => new World({ ...quiet, mixAmong: undefined, mixKeeps: ['like', 'first'] }, 1, []), /mixKeeps/);
});
