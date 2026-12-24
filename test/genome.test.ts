import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { OP, assemble, disassemble, fromHex, instructionCount, toHex } from '../src/sim/genome.ts';

test('hex round trip', () => {
  assert.deepEqual(fromHex(toHex(ANCESTOR)), ANCESTOR);
});

test('rejects malformed hex', () => {
  for (const hex of ['', 'zz0000', '0102', '000000'.repeat(257)]) {
    assert.throws(() => fromHex(hex), /genome/, hex.slice(0, 10));
  }
  assert.equal(instructionCount(fromHex('000000'.repeat(256))), 256);
});

test('assembles negative operands and defaults', () => {
  assert.deepEqual([...assemble([[OP.JMP, 0, -6], [OP.EAT]])], [5, 0, 250, 13, 0, 0]);
});

test('disassembles any bytes', () => {
  assert.equal(disassemble(Uint8Array.from([17, 9, 255])), '0: SET r1 -1');
});

test('disassembles the ancestor', () => {
  assert.equal(disassemble(ANCESTOR), [
    '0: ENERGY r0', '1: SET r1 120', '2: SUB r0 r1', '3: JGT r0 +5', '4: EAT', '5: RAND r2 5',
    '6: MOVE r2', '7: JMP -7', '8: RAND r2 5', '9: REPRODUCE r2', '10: JMP -6',
  ].join('\n'));
});

test('ancestor is simple', () => {
  assert.equal(instructionCount(ANCESTOR), 11);
  const ops = ANCESTOR.filter((_, i) => i % 3 === 0);
  for (const op of [OP.ATTACK, OP.SENSE_FOOD, OP.SENSE_ORG]) assert.ok(!ops.includes(op));
});
