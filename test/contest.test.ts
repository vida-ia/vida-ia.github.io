import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { contest, crowdedContest, growthAlone, watchedContest } from '../experiments/contest.ts';
import { loadConfig } from '../src/io/files.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';

const config = { ...loadConfig(fileURLToPath(new URL('../experiments/baseline.json', import.meta.url))), width: 32, height: 32, packetsPerTick: 25, founders: 20 };
const inert = new Uint8Array(ANCESTOR.length);

test('a contest gives the share of the first population, whichever place it takes', () => {
  assert.equal(contest(config, 1, [ANCESTOR], [inert], 1_000), 1);
  assert.equal(contest(config, 1, [inert], [ANCESTOR], 1_000), 0);
});

test('a contest repeats itself, and has no share when nobody lives', () => {
  const share = contest(config, 2, [ANCESTOR], [ANCESTOR], 300);
  assert.ok(share !== null && share > 0 && share < 1);
  assert.equal(contest(config, 2, [ANCESTOR], [ANCESTOR], 300), share);
  assert.equal(contest(config, 1, [inert], [inert], 1_000), null);
});

test('a crowded contest starts with a full world, no spare food and the mutation of the configuration', () => {
  assert.equal(crowdedContest(config, 1, [ANCESTOR], [inert], { each: 50, ticks: 1_000 }), 1);
  assert.equal(crowdedContest(config, 1, [inert], [ANCESTOR], { each: 50, ticks: 1_000 }), 0);
  const share = crowdedContest(config, 2, [ANCESTOR], [ANCESTOR], { each: 50, ticks: 200 });
  assert.ok(share !== null && share > 0 && share < 1);
  assert.equal(crowdedContest(config, 2, [ANCESTOR], [ANCESTOR], { each: 50, ticks: 0 }), 0.5);
});

test('a watched contest gives the share at every moment asked, whatever the start', () => {
  for (const stocked of [true, false]) {
    const start = { each: 50, stocked, at: [0, 200, 1_000] };
    const shares = watchedContest(config, 1, [ANCESTOR], [inert], start);
    assert.equal(shares[0], 0.5);
    assert.equal(shares[2], 1);
    assert.equal(watchedContest(config, 1, [inert], [ANCESTOR], start)[2], 0);
    assert.deepEqual(watchedContest(config, 1, [ANCESTOR], [inert], start), shares);
  }
  assert.deepEqual(watchedContest(config, 1, [inert], [inert], { each: 50, stocked: false, at: [0, 1_000] }), [0.5, null]);
});

test('stocked food reaches the watched contest and mutation does not', () => {
  const run = (stocked: boolean, byteMutationRate: number) =>
    watchedContest({ ...config, byteMutationRate }, 3, [ANCESTOR], [ANCESTOR], { each: 50, stocked, at: [100, 300] });
  assert.notDeepEqual(run(true, 0.002), run(false, 0.002));
  assert.deepEqual(run(true, 0.002), run(true, 0.5));
});

test('growth alone counts who lives after a while, without mutation', () => {
  const alone = (genomes: Uint8Array[], ticks: number, byteMutationRate = 0.002) =>
    growthAlone({ ...config, byteMutationRate }, 1, genomes, { founders: 10, ticks });
  assert.equal(alone([ANCESTOR], 0), 10);
  assert.ok(alone([ANCESTOR], 150) > 10);
  assert.equal(alone([inert], 1_000), 0);
  assert.equal(alone([ANCESTOR], 150), alone([ANCESTOR], 150, 0.5));
});
