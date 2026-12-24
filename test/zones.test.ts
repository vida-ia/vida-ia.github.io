import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseConfig } from '../src/sim/config.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { World } from '../src/sim/world.ts';
import { baseline, energyBalance, quiet } from './helpers.ts';

const zones = [{ packetsPerTick: 20, packetEnergy: 10 }, { packetsPerTick: 2, packetEnergy: 100 }];
const zoned = { ...baseline, width: 32, height: 32, cellCap: 1_000, zones };

test('zones are vertical strips from west to east', () => {
  const world = new World({ ...quiet, zones }, 1, []);
  assert.deepEqual([0, 3, 4, 7, 8, 63].map((cell) => world.zoneOf(cell)), [0, 0, 1, 1, 0, 1]);
  assert.equal(new World(quiet, 1, []).zoneOf(63), 0);
});

test('each zone gets only its own packets', () => {
  const world = new World(zoned, 1, []);
  for (let i = 0; i < 50; i++) world.dropPackets();
  const got = [0, 0];
  world.food.forEach((food, cell) => {
    got[world.zoneOf(cell)] += food;
    if (world.zoneOf(cell) === 1) assert.equal(food % 100, 0);
  });
  assert.deepEqual(got, [50 * 200, 50 * 200]);
  assert.ok(world.food.some((food) => food === 10));
  assert.equal(world.totals.injected, 50 * 400);
});

test('energy is conserved and the seed decides everything, with zones', () => {
  const run = () => {
    const world = new World(zoned, 7, Array(20).fill(ANCESTOR));
    for (let i = 0; i < 500; i++) {
      world.step();
      assert.equal(energyBalance(world), 0);
    }
    return { totals: world.totals, living: world.organisms().map((o) => [o.id, o.cell, o.energy]) };
  };
  const first = run();
  assert.ok(first.living.length > 0);
  assert.deepEqual(run(), first);
});

test('a width that the zones cannot share is refused, and files cannot set zones', () => {
  assert.throws(() => new World({ ...quiet, zones: [...zones, zones[0]] }, 1, []), /zones/);
  assert.throws(() => new World({ ...quiet, zones: [] }, 1, []), /zones/);
  assert.throws(() => parseConfig({ ...baseline, zones }), /unknown config key: zones/);
});

test('a barrier stops steps and births into another zone, and nothing else', () => {
  const [east, bite] = [2, 14];
  const program = (op: number) => Uint8Array.of(1, 1, east, op, 1, 0);
  const act = (op: number, cell: number, crossing?: number) => {
    const world = new World({ ...quiet, zones, ...(crossing === undefined ? {} : { crossing }) }, 1, []);
    const organism = world.place(program(op), cell, 200, 0);
    const victim = op === bite ? world.place(program(0), cell + 1, 100, 1) : null;
    world.act(organism);
    return { cell: organism.cell, living: world.organisms().length, energy: organism.energy, victim: victim?.energy };
  };
  const [move, reproduce] = [12, 15];
  // Cell 3 is the last one of the west and cell 1 is well inside it.
  assert.equal(act(move, 3).cell, 4);
  assert.equal(act(move, 3, 1).cell, 4);
  assert.equal(act(move, 3, 0).cell, 3);
  assert.equal(act(move, 3, 0).energy, act(move, 3).energy);
  assert.equal(act(move, 1, 0).cell, 2);
  assert.equal(act(reproduce, 3).living, 2);
  assert.equal(act(reproduce, 3, 0).living, 1);
  assert.equal(act(reproduce, 1, 0).living, 2);
  assert.equal(act(bite, 3, 0).victim, 70);
});

test('a closed barrier keeps each lineage in its zone and a wrong value is refused', () => {
  const run = (crossing?: number) => {
    const world = new World({ ...zoned, ...(crossing === undefined ? {} : { crossing }) }, 7, Array(20).fill(ANCESTOR));
    const home = new Map(world.organisms().map((o) => [o.founder, world.zoneOf(o.cell)]));
    for (let i = 0; i < 500; i++) world.step();
    return { away: world.organisms().filter((o) => world.zoneOf(o.cell) !== home.get(o.founder)).length, born: world.totals.births };
  };
  assert.equal(run(0).away, 0);
  assert.ok(run(0).born > 0);
  assert.ok(run().away > 0);
  assert.throws(() => run(1.5), /crossing/);
  assert.throws(() => parseConfig({ ...baseline, crossing: 0 }), /unknown config key: crossing/);
});
