import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FOUNDERS, REFLEX } from '../experiments/founders.ts';
import { stockedWorld } from '../experiments/stocked.ts';
import { OP } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';
import { baseline } from './helpers.ts';

const still = {
  ...baseline, width: 32, height: 32, packetsPerTick: 25, founders: 20,
  byteMutationRate: 0, insertRate: 0, deleteRate: 0, duplicateRate: 0,
};
function run(genome: Uint8Array) {
  const w = stockedWorld(still, 5, genome);
  for (let i = 0; i < 2000; i++) w.step();
  return w;
}

test('sighted and plain founders behave identically until they mutate', () => {
  const [plain, sighted] = [run(FOUNDERS.plain), run(FOUNDERS.sighted)];
  assert.ok(plain.organisms().length > 20);
  assert.deepEqual(sighted.totals, plain.totals);
  assert.equal(plain.totals.stolen, 0);
});

test('the armed founder is one instruction away from the sighted one and steals', () => {
  const { plain, sighted, armed } = FOUNDERS;
  assert.equal(plain.length, sighted.length);
  const changed = [...sighted].flatMap((byte, i) => (byte === armed[i] ? [] : [i]));
  assert.deepEqual(changed.filter((i) => i % 3 === 0).map((i) => [sighted[i], armed[i]]), [[OP.NOP, OP.ATTACK]]);
  assert.equal(changed.length, 1);
  assert.ok(run(armed).totals.stolen > 0);
});

test('reflex founders differ in one byte: only the skittish one leaves after a bite', () => {
  const { skittish, frozen } = REFLEX;
  assert.equal([...skittish].filter((byte, i) => byte !== frozen[i]).length, 1);
  // Runs alone on food for a while, then loses energy as a bite would take it.
  const afterBite = (genome: Uint8Array, loss: number, seed: number) => {
    const w = new World({ ...still, width: 8, height: 8, packetsPerTick: 0 }, seed, []);
    const o = w.place(genome, 27, 100, 0);
    for (let i = 0; i < 4; i++) w.act(o);
    const { cell } = o;
    o.energy -= loss;
    w.act(o);
    return { left: o.cell !== cell, at: o.pc };
  };
  const seeds = Array.from({ length: 60 }, (_, seed) => seed);
  const fled = (genome: Uint8Array, loss: number) => seeds.filter((s) => afterBite(genome, loss, s).left).length;
  assert.ok(fled(skittish, 30) > 30);
  assert.equal(fled(frozen, 30), 0);
  // Without a bite both do the same.
  for (const seed of seeds) assert.deepEqual(afterBite(skittish, 0, seed), afterBite(frozen, 0, seed));
});

test('a stocked world can mix founders and places them like a uniform one', () => {
  const { skittish, frozen } = REFLEX;
  const mixed = stockedWorld(still, 5, (founder) => (founder % 2 === 0 ? skittish : frozen)).organisms();
  assert.deepEqual(mixed.map((o) => o.genome), mixed.map((_, i) => (i % 2 === 0 ? skittish : frozen)));
  assert.deepEqual(mixed.map((o) => o.cell), stockedWorld(still, 5, frozen).organisms().map((o) => o.cell));
});
