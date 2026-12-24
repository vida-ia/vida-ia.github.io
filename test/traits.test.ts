import assert from 'node:assert/strict';
import { test } from 'node:test';
import { measure } from '../experiments/018-moverse-protege/traits.ts';
import { INVADER } from '../experiments/invade.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';
import { quiet } from './helpers.ts';

const NOP = assemble([[OP.NOP]]);
const free = { ...quiet, basalCost: 0, moveCost: 0 };
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);

test('still organisms: energy, births, movement and crowding', () => {
  const w = new World(free, 1, []);
  // Two together, one alone and a thief that does not count as a resident.
  w.place(NOP, 0, 100, 0);
  w.place(NOP, 1, 300, 0);
  w.place(NOP, 36, 200, 0);
  w.place(NOP, 63, 999, INVADER);
  const t = measure(w, 1);
  assert.equal(t.population, 3);
  assert.equal(t.energy, 200);
  assert.equal(t.births, 0);
  assert.equal(t.moving, 0);
  // Two of three have one neighbour; a random layout gives 4 x 3 / 63.
  near(t.crowding, (2 / 3) / (12 / 63));
});

test('fleeing compares movers with and without neighbours', () => {
  // Looks north and only moves, to the south, when somebody is there.
  const shy = assemble([[OP.SET, 0, 1], [OP.SENSE_ORG, 1, 0], [OP.JZ, 1, -2], [OP.SET, 0, 3], [OP.MOVE, 0]]);
  const walker = assemble([[OP.SET, 0, 3], [OP.MOVE, 0]]);
  const run = (genome: Uint8Array) => {
    const w = new World(free, 1, []);
    w.place(NOP, 10, 100, INVADER);
    w.place(genome, 18, 100, 0);
    w.place(genome, 45, 100, 0);
    return measure(w, 1);
  };
  assert.ok(run(shy).fleeing > 1e6);
  assert.equal(run(shy).moving, 0.5);
  near(run(walker).fleeing, 1);
  assert.equal(run(walker).moving, 1);
});
