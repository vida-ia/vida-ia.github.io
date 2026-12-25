import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cannotReproduce, sterilised } from '../experiments/056-invasion-esteril/sterile.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';

test('a sterile copy only loses its instructions to reproduce', () => {
  // 31 also reads as reproduce; the 15 of the third instruction is an argument.
  const genome = Uint8Array.from([15, 1, 2, 31, 3, 4, 1, 15, 15, 13, 0, 0]);
  assert.equal(cannotReproduce(genome), false);
  const copy = sterilised(genome);
  assert.deepEqual([...copy], [0, 1, 2, 0, 3, 4, 1, 15, 15, 13, 0, 0]);
  assert.equal(cannotReproduce(copy), true);
  assert.equal(genome[0], 15);
  assert.equal(cannotReproduce(ANCESTOR), false);
  assert.equal(cannotReproduce(sterilised(ANCESTOR)), true);
});
