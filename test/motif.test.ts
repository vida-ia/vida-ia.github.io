import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FOUNDERS } from '../experiments/founders.ts';
import { OriginCounter, armSight, sightState } from '../experiments/motif.ts';
import { stockedWorld } from '../experiments/stocked.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { baseline } from './helpers.ts';

test('sightState recognises the founders', () => {
  assert.equal(sightState(FOUNDERS.sighted), 'ready');
  assert.equal(sightState(FOUNDERS.armed), 'armed');
  assert.equal(sightState(FOUNDERS.plain), 'none');
  assert.equal(sightState(ANCESTOR), 'none');
});

test('sightState needs matching registers, a real choice and the right jump', () => {
  const block = (dir: number, raw: number, seenBy: number, jump: number, last: number) =>
    assemble([[OP.RAND, dir, raw], [OP.SENSE_ORG, 4, seenBy], [OP.JZ, 4, jump], [OP.EAT, last]]);
  assert.equal(sightState(block(3, 5, 3, 2, 3)), 'ready');
  assert.equal(sightState(block(3, 5, 2, 2, 3)), 'none');
  assert.equal(sightState(block(3, 1, 3, 2, 3)), 'none');
  assert.equal(sightState(block(3, 5, 3, 3, 3)), 'none');
  assert.equal(sightState(block(3, 5, 3, 2, 1)), 'none');
});

test('armSight completes the block and leaves other genomes alone', () => {
  assert.deepEqual(armSight(FOUNDERS.sighted), FOUNDERS.armed);
  assert.deepEqual(armSight(FOUNDERS.plain), FOUNDERS.plain);
});

test('OriginCounter counts armed children of unarmed parents only', () => {
  const still = {
    ...baseline, width: 32, height: 32, packetsPerTick: 25, founders: 20,
    byteMutationRate: 0, insertRate: 0, deleteRate: 0, duplicateRate: 0,
  };
  const born = stockedWorld(still, 5, FOUNDERS.armed);
  const inherited = new OriginCounter(born);
  for (let i = 0; i < 1000; i++) { born.step(); inherited.update(); }
  assert.ok(born.totals.births > 0);
  assert.deepEqual(inherited.ticks, []);

  const world = stockedWorld(still, 5, FOUNDERS.sighted);
  const counter = new OriginCounter(world);
  const planted: number[] = [];
  for (let i = 0; i < 2000; i++) {
    const before = world.organisms().at(-1)!.id;
    world.step();
    const newest = world.organisms().at(-1)!;
    // Arms the first newborn after ticks 100 and 1100, on both sides of a purge of the known states.
    if (newest.id > before && world.tick > 100 + 1000 * planted.length && planted.length < 2) {
      newest.genome = FOUNDERS.armed;
      planted.push(world.tick);
    }
    counter.update();
  }
  assert.equal(planted.length, 2);
  assert.deepEqual(counter.ticks, planted);
  assert.equal(counter.count('armed') + counter.count('ready'), world.organisms().length);
});
