import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INVADER } from '../experiments/invade.ts';
import { avoider, biteAlarm, nudger } from '../experiments/nudge.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';
import { energyBalance, quiet } from './helpers.ts';

const NOP = assemble([[OP.NOP]]);

test('displace moves to a free neighbour cell without spending anything', () => {
  const w = new World(quiet, 1, []);
  const a = w.place(NOP, 0, 100, 0);
  const b = w.place(NOP, 1, 100, 0);
  assert.equal(w.displace(a, 2), false);
  assert.equal(a.cell, 0);
  assert.equal(w.displace(a, 1), true);
  assert.equal(a.cell, 56);
  assert.equal(w.organismAt(56), a);
  assert.equal(w.organismAt(0), null);
  assert.equal(w.organismAt(1), b);
  assert.equal(a.energy, 100);
  assert.equal(energyBalance(w), 0);
});

test('nudges push residents at the given rate, never thieves', () => {
  const run = (rate: number) => {
    const w = new World(quiet, 1, []);
    const resident = w.place(NOP, 0, 100, 0);
    const thief = w.place(NOP, 36, 100, INVADER);
    const nudge = nudger(rate, 7);
    let moved = 0;
    for (let i = 0; i < 2000; i++) {
      const { cell } = resident;
      nudge(w);
      if (resident.cell !== cell) moved++;
    }
    assert.equal(thief.cell, 36);
    return moved / 2000;
  };
  assert.equal(run(0), 0);
  assert.ok(Math.abs(run(0.25) - 0.25) < 0.04, String(run(0.25)));
});

test('avoiders are pushed only next to somebody, to a free cell', () => {
  const w = new World(quiet, 1, []);
  const alone = w.place(NOP, 36, 100, 0);
  const next = w.place(NOP, 9, 100, 0);
  const thief = w.place(NOP, 10, 100, INVADER);
  avoider(1, 3)(w);
  assert.equal(alone.cell, 36);
  assert.equal(thief.cell, 10);
  // Its free neighbours are 1, 8 and 17, none of them next to the thief.
  assert.ok([1, 8, 17].includes(next.cell), String(next.cell));
  const { cell } = next;
  avoider(1, 3)(w);
  assert.equal(next.cell, cell);
  avoider(0, 3)(w);
  assert.equal(next.cell, cell);
});

test('avoiding can be limited to some founders and charged, and who cannot pay stays', () => {
  const w = new World(quiet, 1, []);
  const avoiding = w.place(NOP, 9, 100, 0);
  const passive = w.place(NOP, 10, 100, 5);
  const poor = w.place(NOP, 36, 5, 1);
  w.place(NOP, 37, 100, 6);
  const pushed = avoider(1, 3, { cost: 5, applies: (o) => o.founder < 5 })(w);
  assert.equal(pushed, 1);
  assert.notEqual(avoiding.cell, 9);
  assert.equal(avoiding.energy, 95);
  assert.deepEqual([passive.cell, passive.energy], [10, 100]);
  assert.deepEqual([poor.cell, poor.energy], [36, 5]);
  assert.equal(energyBalance(w), 0);
});

test('avoiding can be limited to some neighbours', () => {
  const w = new World(quiet, 1, []);
  const besideThief = w.place(NOP, 9, 100, 0);
  w.place(NOP, 10, 100, INVADER);
  const besideResident = w.place(NOP, 36, 100, 0);
  const other = w.place(NOP, 37, 100, 0);
  assert.equal(avoider(1, 3, { cost: 5, from: (o) => o.founder === INVADER })(w), 1);
  assert.notEqual(besideThief.cell, 9);
  assert.deepEqual([besideResident.cell, other.cell, besideResident.energy], [36, 37, 100]);
});

test('the bite alarm names those attacked since it was last read', () => {
  const attacker = assemble([[OP.SET, 0, 2], [OP.ATTACK, 0]]);
  const w = new World(quiet, 1, []);
  const alarm = biteAlarm(w);
  const thief = w.place(attacker, 9, 100, INVADER);
  const victim = w.place(NOP, 10, 100, 0);
  const safe = w.place(NOP, 36, 100, 0);
  assert.equal(alarm.bitten(victim), false);
  w.act(thief);
  assert.deepEqual([victim, safe, thief].map((o) => alarm.bitten(o)), [true, false, false]);
  alarm.reset();
  assert.equal(alarm.bitten(victim), false);
});
