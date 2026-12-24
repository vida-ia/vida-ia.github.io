import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';
import { baseline, energyBalance, quiet } from './helpers.ts';

const only = (op: number) => assemble([[op, 0]]);
const nops = (n: number) => assemble(Array.from({ length: n }, () => [OP.NOP] as const));
const empty = () => new World(quiet, 1, []);
const CELL = 27; // x 3, y 3
const EAST = 2;

test('neighbours wrap on all four edges', () => {
  const w = empty();
  assert.deepEqual([0, 1, 2, 3, 4].map((d) => w.neighbour(0, d)), [0, 56, 1, 8, 7]);
  assert.deepEqual([0, 1, 2, 3, 4].map((d) => w.neighbour(63, d)), [63, 55, 56, 7, 62]);
});

test('metabolism grows with genome length', () => {
  for (const [length, cost] of [[32, 2], [33, 3]]) {
    const w = empty();
    const o = w.place(nops(length), CELL, 100, 0);
    w.act(o);
    assert.equal(o.energy, 100 - cost);
    assert.equal(w.totals.dissipated, cost);
  }
});

test('who cannot pay metabolism dies', () => {
  const w = empty();
  const o = w.place(nops(33), CELL, 2, 0);
  w.act(o);
  assert.equal(o.alive, false);
  assert.equal(w.organismAt(CELL), null);
  assert.equal(w.organisms().length, 0);
  assert.equal(w.totals.starved, 1);
  assert.equal(w.totals.dissipated, 2);
});

test('ending the turn at zero is death', () => {
  const w = empty();
  const o = w.place(nops(1), CELL, 2, 0);
  w.act(o);
  assert.equal(o.alive, false);
  assert.equal(w.totals.starved, 1);
});

test('eat takes at most maxEat', () => {
  const w = empty();
  w.food[CELL] = 70;
  const o = w.place(only(OP.EAT), CELL, 100, 0);
  w.act(o);
  assert.equal(o.energy, 100 - 2 - 1 + 50);
  assert.equal(w.food[CELL], 20);
  assert.equal(w.totals.eaten, 50);
});

test('move goes to a free cell', () => {
  const w = empty();
  const o = w.place(only(OP.MOVE), CELL, 100, 0);
  o.registers[0] = EAST;
  w.act(o);
  assert.equal(o.cell, CELL + 1);
  assert.equal(w.organismAt(CELL), null);
  assert.equal(w.organismAt(CELL + 1), o);
  assert.equal(o.energy, 97);
});

test('move fails on occupied cell but is charged', () => {
  const w = empty();
  const o = w.place(only(OP.MOVE), CELL, 100, 0);
  w.place(nops(1), CELL + 1, 100, 1);
  o.registers[0] = EAST;
  w.act(o);
  assert.equal(o.cell, CELL);
  assert.equal(o.energy, 97);
});

test('unaffordable action is neither run nor charged', () => {
  const w = empty();
  const victim = w.place(nops(1), CELL + 1, 100, 1);
  const o = w.place(only(OP.ATTACK), CELL, 4, 0);
  o.registers[0] = EAST;
  w.act(o);
  assert.equal(o.energy, 2);
  assert.equal(victim.energy, 100);
});

test('attack steals a bite and wastes half', () => {
  const w = empty();
  const victim = w.place(nops(1), CELL + 1, 100, 1);
  const o = w.place(only(OP.ATTACK), CELL, 100, 0);
  o.registers[0] = EAST;
  w.act(o);
  assert.equal(victim.energy, 70);
  assert.equal(o.energy, 100 - 2 - 3 + 15);
  assert.equal(w.totals.stolen, 15);
  assert.equal(w.totals.dissipated, 2 + 3 + 15);
});

test('attack kills a drained victim', () => {
  const w = empty();
  const victim = w.place(nops(1), CELL + 1, 5, 1);
  const o = w.place(only(OP.ATTACK), CELL, 100, 0);
  o.registers[0] = EAST;
  w.act(o);
  assert.equal(o.energy, 100 - 2 - 3 + 2);
  assert.equal(victim.alive, false);
  assert.equal(w.organismAt(CELL + 1), null);
  assert.equal(w.totals.killed, 1);
  assert.equal(w.totals.starved, 0);
});

test('direction 0 never targets oneself', () => {
  for (const [op, cost] of [[OP.MOVE, 1], [OP.ATTACK, 3], [OP.REPRODUCE, 11]]) {
    const w = empty();
    const o = w.place(only(op), CELL, 100, 0);
    w.act(o);
    assert.equal(o.energy, 100 - 2 - cost);
    assert.equal(w.organisms().length, 1);
  }
});

test('reproduce splits what is left', () => {
  const w = empty();
  const o = w.place(only(OP.REPRODUCE), CELL, 2 + 11 + 101, 5);
  o.registers[0] = EAST;
  w.act(o);
  const child = w.organismAt(CELL + 1);
  assert.ok(child);
  assert.equal(o.energy, 51);
  assert.equal(child.energy, 50);
  assert.deepEqual([...child.registers], [0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(child.pc, 0);
  assert.equal(child.generation, 1);
  assert.equal(child.founder, 5);
  assert.equal(child.parentId, o.id);
  assert.deepEqual(child.genome, o.genome);
  assert.equal(w.totals.births, 1);
});

test('reproduce fails when the cell is occupied or the child would get nothing', () => {
  const blocked = empty();
  const a = blocked.place(only(OP.REPRODUCE), CELL, 114, 0);
  blocked.place(nops(1), CELL + 1, 100, 1);
  a.registers[0] = EAST;
  blocked.act(a);
  assert.equal(a.energy, 101);
  assert.equal(blocked.totals.births, 0);

  const poor = empty();
  const b = poor.place(only(OP.REPRODUCE), CELL, 14, 0);
  b.registers[0] = EAST;
  poor.act(b);
  assert.equal(b.energy, 1);
  assert.equal(poor.totals.births, 0);
});

test('senses read the world', () => {
  const w = empty();
  w.food[CELL + 1] = 33;
  w.place(nops(1), CELL + 1, 44, 1);
  const o = w.place(
    assemble([[OP.SENSE_FOOD, 1, 0], [OP.SENSE_ORG, 2, 0], [OP.ENERGY, 3], [OP.SENSE_ORG, 4, 7], [OP.EAT]]), CELL, 100, 0,
  );
  o.registers[0] = EAST;
  w.act(o);
  assert.deepEqual([...o.registers.slice(1, 5)], [33, 44, 98, 0]);
});

test('packets respect cellCap', () => {
  const w = new World({ ...quiet, width: 1, height: 1, packetsPerTick: 3, packetEnergy: 40 }, 1, []);
  w.dropPackets();
  assert.equal(w.food[0], 100);
  assert.equal(w.totals.injected, 100);
});

test('newborns wait until the next tick', () => {
  const w = empty();
  const o = w.place(only(OP.REPRODUCE), CELL, 114, 0);
  o.registers[0] = EAST;
  w.step();
  assert.equal(w.organismAt(CELL + 1)?.energy, 50);
  assert.equal(w.tick, 1);
});

test('the dead do not act', () => {
  // Mutual attackers with one bite of life: whoever goes first is the only one to act.
  const w = empty();
  const a = w.place(only(OP.ATTACK), CELL, 10, 0);
  const b = w.place(only(OP.ATTACK), CELL + 1, 10, 1);
  a.registers[0] = EAST;
  b.registers[0] = 4;
  w.step();
  assert.equal(w.organisms().length, 1);
  assert.equal(w.organisms()[0].energy, 10 - 2 - 3 + 5);
  assert.equal(w.totals.killed, 1);
});

test('founders get distinct cells', () => {
  const w = new World(quiet, 1, Array(64).fill(ANCESTOR));
  assert.equal(new Set(w.organisms().map((o) => o.cell)).size, 64);
  assert.deepEqual(w.organisms().map((o) => o.founder), Array.from({ length: 64 }, (_, i) => i));
  assert.equal(energyBalance(w), 0);
  assert.throws(() => new World(quiet, 1, Array(65).fill(ANCESTOR)), /founders/);
});

test('same seed same world', () => {
  const state = (seed: number) => {
    const w = new World({ ...baseline, width: 32, height: 32, packetsPerTick: 25 }, seed, Array(20).fill(ANCESTOR));
    for (let i = 0; i < 1000; i++) w.step();
    assert.ok(w.organisms().length > 0);
    return { organisms: w.organisms(), food: w.food, totals: w.totals };
  };
  assert.deepEqual(state(5), state(5));
  assert.notDeepEqual(state(5), state(6));
});

test('turn order is shuffled fairly', () => {
  let first = 0;
  for (let seed = 0; seed < 400; seed++) {
    const w = new World(quiet, seed, []);
    const a = w.place(only(OP.ATTACK), CELL, 10, 0);
    const b = w.place(only(OP.ATTACK), CELL + 1, 10, 1);
    a.registers[0] = EAST;
    b.registers[0] = 4;
    w.step();
    if (a.alive) first++;
  }
  assert.ok(first > 150 && first < 250, String(first));
});

test('an action costing all the energy left is affordable', () => {
  const w = empty();
  w.place(nops(1), CELL + 1, 100, 1);
  const o = w.place(only(OP.ATTACK), CELL, 2 + 3, 0);
  o.registers[0] = EAST;
  w.act(o);
  assert.equal(o.energy, 15);
});

test('nobody attacks itself in a one-cell world', () => {
  const w = new World({ ...quiet, width: 1, height: 1 }, 1, []);
  const o = w.place(only(OP.ATTACK), 0, 100, 0);
  o.registers[0] = EAST;
  w.act(o);
  assert.equal(o.energy, 95);
});

test('clearing removes whoever is inside, with their energy, and nobody else', () => {
  const w = empty();
  const inside = w.place(nops(1), CELL, 50, 0);
  const outside = w.place(nops(1), CELL + 1, 70, 1);
  w.food[CELL] = 0;
  assert.equal(w.clear((cell) => cell === CELL), 1);
  assert.deepEqual(w.organisms(), [outside]);
  assert.equal(inside.alive, false);
  assert.equal(w.organismAt(CELL), null);
  assert.equal(outside.energy, 70);
  assert.equal(energyBalance(w), 0);
  assert.equal(w.clear(() => false), 0);
});
