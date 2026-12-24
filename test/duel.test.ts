import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALTERED, ORIGINAL, duel, restore, split } from '../experiments/duel.ts';
import type { OrganismRecord } from '../src/io/files.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { OP, assemble, toHex } from '../src/sim/genome.ts';
import { baseline, energyBalance } from './helpers.ts';

const small = { ...baseline, width: 32, height: 32, packetsPerTick: 25 };
const NOP = assemble([[OP.NOP]]);
const records: OrganismRecord[] = Array.from({ length: 41 }, (_, i) => ({
  id: 100 + i, parentId: null, founder: 7, generation: 3, energy: 150 + i, cell: 3 * i, genome: toHex(ANCESTOR),
}));
const times = { settle: 50, ticks: 1000 };

test('restore puts every organism back with its genome and energy', () => {
  const w = restore(small, 1, records);
  assert.equal(w.organisms().length, 41);
  for (const r of records) {
    const o = w.organismAt(r.cell)!;
    assert.equal(o.energy, r.energy);
    assert.equal(toHex(o.genome), r.genome);
  }
  assert.equal(energyBalance(w), 0);
});

test('split alters half of the living and restarts everyone', () => {
  const w = restore(small, 1, records);
  for (const o of w.organisms()) { o.registers[2] = 5; o.pc = 1; }
  split(w, () => NOP);
  const altered = w.organisms().filter((o) => o.founder === ALTERED);
  const original = w.organisms().filter((o) => o.founder === ORIGINAL);
  assert.equal(altered.length, 20);
  assert.equal(original.length, 21);
  for (const o of altered) assert.deepEqual(o.genome, NOP);
  for (const o of original) assert.deepEqual(o.genome, ANCESTOR);
  for (const o of w.organisms()) { assert.equal(o.pc, 0); assert.equal(o.registers[2], 0); }
  assert.equal(energyBalance(w), 0);
});

test('originals displace a broken copy and tie with an identical one', () => {
  assert.equal(duel(small, 1, records, () => NOP, times), 1);
  const shares = Array.from({ length: 60 }, (_, seed) => duel(small, seed, records, (g) => g, times));
  const mean = shares.reduce((a, b) => a + b) / shares.length;
  assert.ok(mean > 0.4 && mean < 0.6, String(mean));
});

test('duel is deterministic and keeps the mutation of the config', () => {
  assert.equal(duel(small, 3, records, (g) => g, times), duel(small, 3, records, (g) => g, times));
  const still = { ...small, byteMutationRate: 0, insertRate: 0, deleteRate: 0, duplicateRate: 0 };
  assert.notEqual(duel(small, 3, records, (g) => g, times), duel(still, 3, records, (g) => g, times));
});
