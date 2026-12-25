import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { sterilised } from '../experiments/056-invasion-esteril/sterile.ts';
import { canBreed } from '../experiments/058-parejas-al-azar/fertility.ts';
import { changed, trio } from '../experiments/058-parejas-al-azar/pairs.ts';
import { loadConfig } from '../src/io/files.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { Rng } from '../src/sim/rng.ts';

const program = (...ops: number[]) => Uint8Array.from(ops.flatMap((op) => [op, 0, 0]));

test('the fertility test with company accepts the ancestor and rejects its sterile copy', () => {
  const config = loadConfig(fileURLToPath(new URL('../experiments/baseline.json', import.meta.url)));
  assert.equal(canBreed(ANCESTOR, config), true);
  assert.equal(canBreed(sterilised(ANCESTOR), config), false);
});

test('changes are counted by instruction, not by byte', () => {
  assert.equal(changed(Uint8Array.from([1, 2, 3, 4, 5, 6]), Uint8Array.from([9, 9, 3, 4, 5, 6])), 1);
});

test('partners give the same block, and the matched one changes the mother as much as the sterile one', () => {
  const mother = program(1, 1, 1, 1, 1, 1);
  const sterile = [program(2, 2, 2, 2, 2, 2)];
  for (let seed = 0; seed < 20; seed++) {
    const t = trio(mother, sterile, [mother, program(3, 3, 3, 3, 3, 3)], new Rng(seed));
    assert.equal(t.changedBySterile, changed(mother, t.sterile));
    assert.ok(t.matched);
    // The same instructions change, only their content differs.
    assert.deepEqual([...t.matched].map((b) => b === 3), [...t.sterile].map((b) => b === 2));
  }
  assert.equal(trio(mother, sterile, [mother], new Rng(1)).matched, null);
});
