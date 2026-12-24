import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INVADER, convert, invade } from '../experiments/invade.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';
import { baseline, energyBalance, quiet } from './helpers.ts';

const small = { ...baseline, width: 32, height: 32, packetsPerTick: 25 };
const NOP = assemble([[OP.NOP]]);
const times = { settle: 300, ticks: 1000 };

test('convert changes a share of the living without touching energy', () => {
  const w = new World(quiet, 1, Array(40).fill(ANCESTOR));
  for (const o of w.organisms()) o.registers[3] = 9;
  convert(w, [NOP], 0.05);
  const invaders = w.organisms().filter((o) => o.founder === INVADER);
  assert.equal(invaders.length, 2);
  for (const o of invaders) {
    assert.deepEqual(o.genome, NOP);
    assert.deepEqual([...o.registers], [0, 0, 0, 0, 0, 0, 0, 0]);
    assert.equal(o.pc, 0);
  }
  assert.equal(w.organisms().filter((o) => o.registers[3] === 9).length, 38);
  assert.equal(energyBalance(w), 0);
});

test('inert invaders vanish and viable ones replace inert residents', () => {
  assert.equal(invade(small, 1, [ANCESTOR], [NOP], times), 0);
  assert.equal(invade(small, 1, [NOP], [ANCESTOR], { settle: 10, ticks: 1000 }), 1);
});

test('neutral invaders keep their share on average', () => {
  const shares = Array.from({ length: 60 }, (_, seed) => invade(small, seed, [ANCESTOR], [ANCESTOR], times));
  const mean = shares.reduce((a, b) => a + b) / shares.length;
  assert.ok(mean > 0.02 && mean < 0.09, String(mean));
});

test('invade is deterministic', () => {
  assert.equal(invade(small, 3, [ANCESTOR], [ANCESTOR], times), invade(small, 3, [ANCESTOR], [ANCESTOR], times));
});
