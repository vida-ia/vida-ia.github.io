import assert from 'node:assert/strict';
import { test } from 'node:test';
import { align, space } from '../experiments/084-como-se-separan/spacing.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { assemble, OP } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import { runTurn } from '../src/sim/interpreter.ts';
import { Rng } from '../src/sim/rng.ts';

/** The first actions of a program whose energy goes up and down. */
const actions = (genome: Genome) => {
  const cpu = { genome, registers: new Int32Array(8), pc: 0 };
  const rng = new Rng(5);
  return Array.from({ length: 200 }, (_, i) => runTurn(cpu, { energy: () => (i % 7) * 40, food: () => i % 3, organism: () => 0 }, rng, 500));
};

test('a spaced program acts the same', () => {
  const rng = new Rng(1);
  for (let round = 0; round < 50; round++) {
    const gaps = Array.from({ length: ANCESTOR.length / 3 + 1 }, () => rng.below(4));
    const spaced = space(ANCESTOR, gaps)!;
    assert.equal(spaced.length / 3, ANCESTOR.length / 3 + gaps.reduce((sum, g) => sum + g, 0));
    assert.deepEqual(actions(spaced), actions(ANCESTOR));
  }
});

test('jumps that go round the program keep their target', () => {
  const genome = assemble([[OP.JMP, 0, 7], [OP.EAT], [OP.MOVE, 1], [OP.JMP, 0, -5]]);
  assert.deepEqual(actions(space(genome, [1, 0, 2, 0, 3])!), actions(genome));
});

test('without gaps nothing changes', () => {
  assert.deepEqual(space(ANCESTOR, new Array(ANCESTOR.length / 3 + 1).fill(0)), ANCESTOR);
});

test('aligning undoes an insertion', () => {
  const longer = Uint8Array.from([...ANCESTOR.subarray(0, 6), OP.ATTACK, 7, 0, ...ANCESTOR.subarray(6)]);
  const [a, b] = align(ANCESTOR, longer);
  assert.deepEqual(a, [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.ok(b.every((gap) => gap === 0));
});

test('aligned programs end with the same length', () => {
  const rng = new Rng(3);
  for (let round = 0; round < 50; round++) {
    const [a, b] = [5 + rng.below(20), 5 + rng.below(20)].map((n): Genome => Uint8Array.from({ length: n * 3 }, () => rng.below(256)));
    const [x, y] = align(a, b);
    const total = (gaps: number[]) => gaps.reduce((sum, g) => sum + g, 0);
    assert.equal(a.length / 3 + total(x), b.length / 3 + total(y));
  }
});
