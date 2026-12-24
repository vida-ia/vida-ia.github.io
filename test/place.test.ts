import assert from 'node:assert/strict';
import { test } from 'node:test';
import { workingPlace } from '../experiments/033-reflejo-que-actua/place.ts';
import { FOUNDERS } from '../experiments/founders.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { baseline } from './helpers.ts';

const range = (from: number, length: number) => Array.from({ length }, (_, i) => from + i);

test('in the armed founder the reflex works: it leaves sooner than the original and than its frozen twin', () => {
  const place = workingPlace(baseline, FOUNDERS.armed, range(0, 40), range(1_000, 200))!;
  assert.ok(place.gain >= 0.3, `${place.gain}`);
  assert.equal(place.gain, Math.min(place.original, place.frozen) - place.skittish);
});

test('a genome that leaves every turn has nothing to gain', () => {
  const restless = assemble([[OP.RAND, 2, 4], [OP.SET, 3, 1], [OP.ADD, 2, 3], [OP.MOVE, 2]]);
  assert.ok(workingPlace(baseline, restless, range(0, 20), range(1_000, 40))!.gain < 0.1);
});

test('without free registers there is no place', () => {
  const full = assemble([[OP.EAT], ...[0, 1, 2, 3, 4, 5, 6].map((r) => [OP.SET, r, 1] as const)]);
  assert.equal(workingPlace(baseline, full, range(0, 5), range(1_000, 5)), null);
});
