import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseConfig, withoutMutation } from '../src/sim/config.ts';

const baseline = () => JSON.parse(readFileSync(new URL('../experiments/baseline.json', import.meta.url), 'utf8'));

test('parses baseline', () => {
  assert.deepEqual(parseConfig(baseline()), {
    width: 128, height: 128, packetsPerTick: 400, packetEnergy: 10, cellCap: 100,
    founders: 100, founderEnergy: 200, basalCost: 1, moveCost: 1, eatCost: 1,
    attackCost: 3, reproduceBaseCost: 10, maxEat: 50, bite: 30, instructionsPerTurn: 16,
    byteMutationRate: 0.002, insertRate: 0.02, deleteRate: 0.02, duplicateRate: 0.02,
  });
});

const bad: [string, (c: Record<string, unknown>) => void][] = [
  ['packetPerTick', (c) => { c.packetPerTick = 1; }],
  ['bite', (c) => { delete c.bite; }],
  ['width', (c) => { c.width = 0; }],
  ['bite', (c) => { c.bite = 1.5; }],
  ['insertRate', (c) => { c.insertRate = 1.1; }],
  ['founders', (c) => { c.founders = 128 * 128 + 1; }],
];
for (const [key, change] of bad) {
  test(`rejects bad config: ${key} via ${change}`, () => {
    const config = baseline();
    change(config);
    assert.throws(() => parseConfig(config), new RegExp(`\\b${key}\\b`));
  });
}

test('rejects a config that is not an object', () => {
  for (const value of [null, [], 'x']) assert.throws(() => parseConfig(value), /object/);
});

test('withoutMutation zeroes only the rates', () => {
  const config = parseConfig(baseline());
  assert.deepEqual(withoutMutation(config), {
    ...config, byteMutationRate: 0, insertRate: 0, deleteRate: 0, duplicateRate: 0,
  });
});
