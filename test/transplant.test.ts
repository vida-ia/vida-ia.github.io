import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localAdvantage, places, transplant } from '../experiments/transplant.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import { baseline } from './helpers.ts';

/** The ancestor with two more instructions between eating and wandering. */
const eater = (...block: [op: number, a?: number, b?: number][]): Genome => assemble([
  [OP.ENERGY, 0], [OP.SET, 1, 120], [OP.SUB, 0, 1], [OP.JGT, 0, 7],
  [OP.EAT], ...block, [OP.RAND, 2, 5], [OP.MOVE, 2], [OP.JMP, 0, -9],
  [OP.RAND, 2, 5], [OP.REPRODUCE, 2], [OP.JMP, 0, -12],
]);
const wanders = eater([OP.NOP], [OP.NOP]);
const finishes = eater([OP.SENSE_FOOD, 3, 7], [OP.JGT, 3, -2]);

const mean = (a: Genome, b: Genome) => [1, 2, 3, 4]
  .map((seed) => localAdvantage(transplant(baseline, seed, [a], [b], 1_500)!)).reduce((x, y) => x + y, 0) / 4;

test('both places get the same energy', () => {
  const { crumbs, feasts } = places(baseline);
  assert.equal(crumbs.packetsPerTick * crumbs.packetEnergy, feasts.packetsPerTick * feasts.packetEnergy);
});

test('finishing the food of a cell pays more among feasts, and the measure has a sign', () => {
  const [forward, backward] = [mean(wanders, finishes), mean(finishes, wanders)];
  assert.ok(forward > 0.15, `${forward}`);
  assert.ok(backward < -0.15, `${backward}`);
});

test('a group against itself has no local advantage', () => {
  const same = mean(finishes, finishes);
  assert.ok(Math.abs(same) < 0.15, `${same}`);
});

test('when everybody dies there is no measure', () => {
  assert.equal(transplant(baseline, 1, [assemble([[OP.NOP]])], [assemble([[OP.NOP]])], 500), null);
});
