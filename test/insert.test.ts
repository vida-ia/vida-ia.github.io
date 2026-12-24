import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withRandomInsertion } from '../experiments/insert.ts';
import { OP, assemble, instructionCount } from '../src/sim/genome.ts';
import { Rng } from '../src/sim/rng.ts';

const parent = assemble([[OP.EAT, 1, 1], [OP.EAT, 2, 2], [OP.EAT, 3, 3]]);

test('inserts one instruction anywhere and keeps the rest', () => {
  const positions = new Set<number>();
  const registers = new Set<number>();
  for (let seed = 0; seed < 300; seed++) {
    const child = withRandomInsertion(parent, OP.ATTACK, new Rng(seed));
    assert.equal(instructionCount(child), 4);
    const at = [0, 1, 2, 3].find((i) => child[i * 3] === OP.ATTACK)!;
    assert.deepEqual([...child.slice(0, at * 3), ...child.slice(at * 3 + 3)], [...parent]);
    positions.add(at);
    registers.add(child[at * 3 + 1]);
  }
  assert.equal(positions.size, 4);
  assert.equal(registers.size, 8);
});

test('control and attack differ only in the opcode', () => {
  const attack = withRandomInsertion(parent, OP.ATTACK, new Rng(5));
  const control = withRandomInsertion(parent, OP.NOP, new Rng(5));
  assert.deepEqual(attack.map((byte) => (byte === OP.ATTACK ? OP.NOP : byte)), control);
});
