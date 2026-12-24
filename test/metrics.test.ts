import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { sample } from '../src/sim/metrics.ts';
import { World } from '../src/sim/world.ts';
import { baseline, quiet } from './helpers.ts';

const NOP = assemble([[OP.NOP]]);
const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} vs ${expected}`);

test('diversity counts identical genomes together', () => {
  const same = sample(new World(quiet, 1, [NOP, NOP.slice(), NOP, NOP]));
  near(same.shannon, 0);
  assert.equal(same.distinctGenomes, 1);
  const half = sample(new World(quiet, 1, [NOP, ANCESTOR, NOP, ANCESTOR]));
  near(half.shannon, Math.LN2);
  assert.equal(half.distinctGenomes, 2);
  assert.equal(half.meanGenomeLength, 6);
});

test('sample of an extinct world has no NaN', () => {
  const s = sample(new World(quiet, 1, []));
  for (const [key, value] of Object.entries(s)) if (key !== 'founderCounts') assert.equal(value, 0, key);
  assert.deepEqual(s.founderCounts, {});
});

test('sample adds up on a live world', () => {
  const w = new World({ ...baseline, width: 32, height: 32, packetsPerTick: 25 }, 1, Array(20).fill(ANCESTOR));
  for (let i = 0; i < 500; i++) w.step();
  const s = sample(w);
  assert.equal(s.tick, 500);
  assert.ok(s.population > 0 && s.maxGeneration > 0);
  assert.equal(Object.values(s.founderCounts).reduce((a, b) => a + b, 0), s.population);
  assert.equal(20 + s.births - s.starved - s.killed, s.population);
  assert.equal(w.totals.initial + s.injected, s.foodEnergy + s.organismEnergy + s.dissipated);
  assert.equal(s.eaten, w.totals.eaten);
});
