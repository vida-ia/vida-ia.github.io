import assert from 'node:assert/strict';
import { test } from 'node:test';
import { challenge } from '../experiments/challenge.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { FOUNDERS, REFLEX } from '../experiments/founders.ts';
import { stockedWorld } from '../experiments/stocked.ts';
import { sideBySide } from '../experiments/transplant.ts';
import { sample } from '../src/sim/metrics.ts';
import { FOUNDER_NAMES, SCENES, parsePair, parseSeed, parseTick } from '../src/viewer/scenes.ts';
import { openChallenge, openWorld, openZones } from '../src/viewer/session.ts';
import { NEWBORN, PEACEFUL, THIEF, Tracker, classify } from '../src/viewer/tracker.ts';
import { baseline } from './helpers.ts';

const small = { ...baseline, width: 32, height: 32, packetsPerTick: 25, founders: 20 };
const thieves = { seed: 5, founder: 'armed' } as const;

test('classify uses the 5 % threshold', () => {
  assert.equal(classify(0, 0), NEWBORN);
  assert.equal(classify(95, 5), THIEF);
  assert.equal(classify(96, 4), PEACEFUL);
  assert.equal(classify(0, 10), THIEF);
  assert.equal(classify(10, 0), PEACEFUL);
});

test('a session follows exactly the world of the experiments', () => {
  const session = openWorld(small, thieves);
  const world = stockedWorld(small, 5, FOUNDERS.armed);
  for (let i = 0; i < 3000; i++) { session.step(); world.step(); }
  const snapshot = session.snapshot();
  assert.deepEqual(sample(session.world), sample(world));
  assert.equal(snapshot.tick, 3000);
  assert.equal(snapshot.eaten, world.totals.eaten);
  assert.equal(snapshot.stolen, world.totals.stolen);
  assert.deepEqual([...snapshot.ids], world.organisms().map((o) => o.id));
  assert.deepEqual([...snapshot.cells], world.organisms().map((o) => o.cell));
  assert.deepEqual([...snapshot.energies], world.organisms().map((o) => o.energy));
  assert.deepEqual([...snapshot.food], [...world.food]);
  assert.ok(snapshot.kinds.includes(THIEF));
  assert.equal(snapshot.flashes.length % 2, 0);
  assert.equal(snapshot.history.length, 3);
});

test('theft figures, order of attacks and lifetime gains match an independent count', () => {
  const session = openWorld(small, thieves);
  const { world } = session;
  const observer = world.observer!;
  const marks = [{ eaten: 0, stolen: 0 }];
  const life = new Map<number, [number, number]>();
  let pairs: number[] = [];
  const add = (id: number, i: 0 | 1, n: number) => {
    const gains = life.get(id) ?? [0, 0];
    gains[i] += n;
    life.set(id, gains);
  };
  world.observer = {
    ate: (o, n) => { add(o.id, 0, n); observer.ate(o, n); },
    attacked: (a, v, lost, n) => { add(a.id, 1, n); pairs.push(a.cell, v.cell); observer.attacked(a, v, lost, n); },
  };
  for (let i = 0; i < 3500; i++) {
    pairs = [];
    session.step();
    if (world.tick % 1000 === 0) marks.push({ eaten: world.totals.eaten, stolen: world.totals.stolen });
  }
  const share = (from: typeof marks[0], to: typeof marks[0]) =>
    (to.stolen - from.stolen) / (to.eaten - from.eaten + to.stolen - from.stolen);
  const now = session.snapshot();
  assert.deepEqual(now.history, [0, 1, 2].map((i) => share(marks[i], marks[i + 1])));
  assert.equal(now.theft, share(marks[2], world.totals));
  assert.deepEqual([...now.flashes], pairs);
  assert.deepEqual([...now.kinds], [...now.ids].map((id) => classify(...(life.get(id) ?? [0, 0] as const))));
});

test('the tracker forgets the dead', () => {
  const session = openWorld(small, thieves);
  const tracker = session.world.observer as Tracker;
  for (let i = 0; i < 1000; i++) session.step();
  assert.ok(session.world.totals.births > session.world.organisms().length);
  assert.equal(tracker.size, session.world.organisms().length);
});

test('the last tick of attacks is shown and earlier ones are dropped', () => {
  const session = openWorld(small, thieves);
  let attacks = 0;
  for (let i = 0; i < 500; i++) {
    const before = session.world.totals.stolen;
    session.step();
    const pairs = session.snapshot().flashes.length / 2;
    if (session.world.totals.stolen === before) assert.equal(pairs, 0);
    attacks += pairs;
  }
  assert.ok(attacks > 0);
});

test('a selected organism that dies keeps its last data', () => {
  const session = openWorld(small, thieves);
  const { id } = session.world.organisms()[0];
  session.select(id);
  let last = session.snapshot().selected!;
  assert.equal(last.alive, true);
  assert.equal(last.genome.length % 3, 0);
  while (session.world.organisms().some((o) => o.id === id)) {
    assert.ok(session.world.tick < 100_000, 'the organism never died');
    session.step();
    const now = session.snapshot().selected!;
    if (now.alive) {
      const living = session.world.organisms().find((o) => o.id === id)!;
      assert.deepEqual([now.energy, now.cell, now.pc, now.tick], [living.energy, living.cell, living.pc, session.world.tick]);
      last = now;
    }
  }
  const dead = session.snapshot().selected!;
  assert.equal(dead.alive, false);
  assert.equal(dead.id, id);
  assert.equal(dead.generation, last.generation);
  assert.deepEqual(dead.genome, last.genome);
  session.select(null);
  assert.equal(session.snapshot().selected, null);
});

test('an extinct world is reported', () => {
  const session = openWorld({ ...small, basalCost: 1000 }, thieves);
  session.step();
  assert.equal(session.extinct, true);
  assert.equal(session.snapshot().theft, 0);
});

test('scenes and numeric fields', () => {
  assert.deepEqual(SCENES.flatMap(({ open }) => (open.kind === 'world' ? [[open.seed, open.founder]] : [])), [[13006, 'sighted'], [14004, 'plain'], [15001, 'armed'], [24001, 'skittish']]);
  assert.deepEqual(SCENES.flatMap(({ open }) => (open.kind === 'challenge' ? [[open.pair, open.side]] : [])), [[16026, 'theft'], [16026, 'harmless']]);
  assert.equal(parsePair('16.029'), 16029);
  assert.equal(parsePair('16000'), null);
  assert.equal(parsePair('16061'), null);
  assert.equal(parseSeed(' 42 '), 42);
  assert.equal(parseTick('20.000'), 20_000);
  for (const bad of ['', '-1', '1,5', '1.5', 'abc', '1e3', '99999999999']) {
    assert.equal(parseSeed(bad), null, bad);
    assert.equal(parseTick(bad), null, bad);
  }
});

test('a challenge ends like the one of the experiment and shows who was released', () => {
  const [residents, released] = [[FOUNDERS.armed], [FOUNDERS.armed]];
  const session = openChallenge(small, residents, released);
  const expected = challenge(small, 1, [FOUNDERS.sighted], [FOUNDERS.sighted], released, { settle: 2_000, ticks: 1_000 });
  while (session.world.tick < 2_000) session.step();
  assert.equal(session.snapshot().kinds.includes(THIEF), false);
  session.step();
  assert.ok(session.snapshot().kinds.includes(THIEF));
  while (session.world.tick < 3_000) session.step();
  const { kinds } = session.snapshot();
  const count = (kind: number) => kinds.reduce((sum, k) => sum + Number(k === kind), 0);
  assert.equal(count(THIEF), expected.thieves);
  assert.equal(count(PEACEFUL) + count(NEWBORN), expected.x + expected.y);
});

test('every founder of the list opens a world with its own program', () => {
  const programs = { ancestor: ANCESTOR, ...FOUNDERS, ...REFLEX };
  assert.deepEqual(Object.keys(FOUNDER_NAMES).sort(), Object.keys(programs).sort());
  for (const founder of Object.keys(FOUNDER_NAMES) as (keyof typeof programs)[]) {
    const [first] = openWorld(small, { seed: 5, founder }).world.organisms();
    assert.deepEqual(first.genome, programs[founder], founder);
  }
});

test('the scene with zones is the world of experiment 035, with the living of each zone', () => {
  const session = openZones(baseline, 3);
  const world = stockedWorld(sideBySide(baseline, 'feasts'), 3);
  for (let i = 0; i < 300; i++) { session.step(); world.step(); }
  assert.deepEqual(sample(session.world), sample(world));
  const { zones } = session.snapshot();
  assert.deepEqual(zones, [0, 1].map((zone) => world.organisms().filter((o) => world.zoneOf(o.cell) === zone).length));
  assert.ok(zones.every((living) => living > 0));
  assert.deepEqual(openWorld(small, thieves).snapshot().zones, []);
});

test('food beyond what a byte holds is shown as plenty, not as nothing', () => {
  const session = openZones(baseline, 3);
  session.world.food[7] = 256;
  assert.equal(session.snapshot().food[7], 255);
});
