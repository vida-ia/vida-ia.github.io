import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { sterilised } from '../experiments/056-invasion-esteril/sterile.ts';
import { canBreed } from '../experiments/057-de-donde-salen/fertility.ts';
import { loadConfig } from '../src/io/files.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { OP } from '../src/sim/genome.ts';

const config = loadConfig(fileURLToPath(new URL('../experiments/baseline.json', import.meta.url)));

test('the ancestor can breed and its sterile copy cannot', () => {
  assert.equal(canBreed(ANCESTOR, config), true);
  assert.equal(canBreed(sterilised(ANCESTOR), config), false);
});

test('a program that keeps the instruction but never reaches it cannot breed', () => {
  // Eating ends the turn; the jump back means the last instruction is never read.
  const looping = Uint8Array.from([OP.EAT, 0, 0, OP.JMP, 255, 0, OP.REPRODUCE, 1, 0]);
  assert.equal(canBreed(looping, config), false);
});
