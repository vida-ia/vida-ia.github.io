import assert from 'node:assert/strict';
import { test } from 'node:test';
import { disarm } from '../experiments/disarm.ts';
import { OP, assemble } from '../src/sim/genome.ts';

test('disarm replaces only attack opcodes, including aliases', () => {
  // 30 is an alias of ATTACK; 14 as an operand must survive.
  const armed = assemble([[OP.ATTACK, 2], [OP.SET, 14, 14], [30, 1, 5], [OP.EAT]]);
  const before = armed.slice();
  assert.deepEqual(disarm(armed), assemble([[OP.NOP, 2], [OP.SET, 14, 14], [OP.NOP, 1, 5], [OP.EAT]]));
  assert.deepEqual(armed, before);
});
