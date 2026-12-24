import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FOUNDERS } from '../experiments/founders.ts';
import { stockedWorld } from '../experiments/stocked.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { World } from '../src/sim/world.ts';
import { baseline, quiet } from './helpers.ts';

const small = { ...baseline, width: 32, height: 32, packetsPerTick: 25, founders: 20 };

test('an observer sees every gain and changes nothing', () => {
  const [plain, watched] = [1, 2].map(() => stockedWorld(small, 5, FOUNDERS.armed));
  const seen = { eaten: 0, stolen: 0, lost: 0 };
  watched.observer = {
    ate: (_, amount) => { seen.eaten += amount; },
    attacked: (_attacker, _victim, lost, gained) => { seen.lost += lost; seen.stolen += gained; },
  };
  for (let i = 0; i < 2000; i++) { plain.step(); watched.step(); }
  assert.ok(seen.stolen > 0);
  assert.equal(seen.eaten, watched.totals.eaten);
  assert.equal(seen.stolen, watched.totals.stolen);
  assert.ok(seen.lost >= 2 * seen.stolen);
  assert.deepEqual(watched.totals, plain.totals);
  assert.deepEqual(watched.organisms(), plain.organisms());
});

test('attacking an empty cell is not reported', () => {
  const world = new World(quiet, 1, []);
  const thief = world.place(FOUNDERS.armed, 9, 100, 0);
  world.place(ANCESTOR, 40, 100, 1);
  let attacks = 0;
  world.observer = { ate: () => {}, attacked: () => { attacks++; } };
  for (let i = 0; i < 10; i++) world.act(thief);
  assert.equal(attacks, 0);
});
