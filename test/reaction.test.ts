import assert from 'node:assert/strict';
import { test } from 'node:test';
import { REFLEX } from '../experiments/founders.ts';
import { reaction } from '../experiments/reaction.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { baseline } from './helpers.ts';

const seeds = Array.from({ length: 100 }, (_, i) => i);

test('the reaction tells a genome that leaves after a bite from one that stays', () => {
  const [skittish, frozen] = [REFLEX.skittish, REFLEX.frozen].map((g) => reaction(baseline, g, seeds)!.saved);
  assert.ok(skittish > frozen + 0.3, `${skittish} ${frozen}`);
  // Only moves after losing energy: it leaves at once, and otherwise never.
  const alarmed = assemble([
    [OP.ENERGY, 0], [OP.SUB, 1, 0], [OP.SET, 2, 20], [OP.SUB, 1, 2], [OP.MOV, 3, 1], [OP.MOV, 1, 0],
    [OP.JGT, 3, 3], [OP.EAT], [OP.JMP, 0, -8], [OP.SET, 4, 1], [OP.MOVE, 4], [OP.JMP, 0, -11],
  ]);
  assert.deepEqual(reaction(baseline, alarmed, seeds), { saved: 9, calm: 10 });
  assert.deepEqual(reaction(baseline, assemble([[OP.EAT]]), seeds), { saved: 0, calm: 10 });
});

test('a genome that dies before the bite cannot be measured', () => {
  assert.equal(reaction(baseline, assemble([[OP.ATTACK, 0]]), [1, 2]), null);
});
