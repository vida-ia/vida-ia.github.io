import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approach, differences, Parasites, within } from '../experiments/102-parasitos/parasites.ts';
import { Rng } from '../src/sim/rng.ts';

const program = (...bytes: number[]) => Uint8Array.from(bytes);
const rules = { fit: 0.5, death: 0, brood: 4, learn: 0, most: 1_000 };

test('differences counts instructions, not bytes, and those that one program lacks', () => {
  assert.equal(differences(program(1, 2, 3, 4, 5, 6), program(1, 2, 3, 4, 5, 6)), 0);
  assert.equal(differences(program(1, 2, 3, 4, 5, 6), program(9, 9, 3, 4, 5, 6)), 1);
  assert.equal(differences(program(1, 2, 3), program(1, 2, 3, 4, 5, 6, 7, 8, 9)), 2);
});

test('a parasite enters a host less the more it differs from its key', () => {
  const entered = (host: Uint8Array) => Array.from({ length: 2_000 }, (_, seed) =>
    new Parasites(rules, [program(1, 1, 1, 2, 2, 2)], new Rng(seed)).step(1, () => host).size).reduce((a, b) => a + b);
  assert.equal(entered(program(1, 1, 1, 2, 2, 2)), 2_000);
  assert.ok(Math.abs(entered(program(1, 1, 1, 9, 2, 2)) - 1_000) < 100);
  assert.ok(Math.abs(entered(program(9, 1, 1, 9, 2, 2)) - 500) < 100);
});

test('a dead host leaves a brood, whose keys are those of the parent or, if it learns, of the host', () => {
  const key = program(1, 1, 1);
  const host = program(1, 1, 1);
  const kin = new Parasites(rules, [key], new Rng(1));
  assert.deepEqual([...kin.step(1, () => host)], [0]);
  assert.equal(kin.keys.length, 4);
  assert.ok(kin.keys.every((k) => k === key));
  const learned = new Parasites({ ...rules, learn: 1 }, [key], new Rng(1));
  learned.step(1, () => host);
  assert.ok(learned.keys.every((k) => k === host));
});

test('two parasites cannot kill the same host, they starve without hosts, and there is a limit', () => {
  const crowd = new Parasites(rules, Array(10).fill(program(1, 1, 1)), new Rng(1));
  assert.equal(crowd.step(1, () => program(1, 1, 1)).size, 1);
  assert.equal(crowd.keys.length, 13);
  const starving = new Parasites({ ...rules, death: 0.5 }, Array(100).fill(program(1, 1, 1)), new Rng(1));
  for (let i = 0; i < 30; i++) starving.step(1, () => null);
  assert.equal(starving.keys.length, 0);
  const full = new Parasites({ ...rules, most: 12 }, Array(10).fill(program(1, 1, 1)), new Rng(1));
  full.step(1, () => program(1, 1, 1));
  assert.equal(full.keys.length, 12);
});

test('parasites that mutate never take the program of the host', () => {
  const key = program(1, 1, 1);
  const host = program(1, 1, 1);
  const changed = program(7, 7, 7);
  const blind = new Parasites({ ...rules, learn: 1, mutated: (k) => (k === key ? changed : k) }, [key], new Rng(1));
  blind.step(1, () => host);
  assert.equal(blind.keys.length, 4);
  assert.ok(blind.keys.every((k) => k === changed));
});

test('a key approaches a host by one instruction at most, until they are the same', () => {
  const near = (key: Uint8Array, host: Uint8Array) => {
    const rng = new Rng(3);
    const before = key.slice();
    let current = key;
    for (let i = 0; i < 200; i++) {
      const next = approach(current, host, rng);
      assert.ok([0, 1].includes(differences(current, host) - differences(next, host)));
      current = next;
    }
    assert.deepEqual(key, before);
    assert.deepEqual(current, host);
  };
  near(program(1, 1, 1, 2, 2, 2, 3, 3, 3), program(1, 1, 1, 9, 2, 2, 8, 3, 3));
  near(program(1, 1, 1), program(4, 4, 4, 5, 5, 5, 6, 6, 6));
  near(program(4, 4, 4, 5, 5, 5, 6, 6, 6), program(1, 1, 1));
});

test('those that change their key can look at the host that they killed', () => {
  const host = program(1, 1, 1);
  const seen: Uint8Array[] = [];
  new Parasites({ ...rules, learn: 1, mutated: (key, dead) => { seen.push(dead); return key; } }, [program(1, 1, 1)], new Rng(1)).step(1, () => host);
  assert.deepEqual(seen, [host, host, host, host]);
});

/** The usual table of the edit distance, without any shortcut. */
function distance(a: Uint8Array, b: Uint8Array): number {
  const at = (g: Uint8Array, i: number) => g.slice(i * 3, i * 3 + 3).join();
  const table = Array.from({ length: a.length / 3 + 1 }, (_, i) => Array.from({ length: b.length / 3 + 1 }, (_, j) => i + j));
  for (let i = 1; i < table.length; i++) {
    for (let j = 1; j < table[0].length; j++) {
      table[i][j] = Math.min(table[i - 1][j] + 1, table[i][j - 1] + 1, table[i - 1][j - 1] + (at(a, i - 1) === at(b, j - 1) ? 0 : 1));
    }
  }
  return table[a.length / 3][b.length / 3];
}

test('within says whether so many changes, insertions and losses turn one program into another', () => {
  const rng = new Rng(5);
  const some = () => program(...Array.from({ length: 1 + rng.below(9) }, () => rng.below(3)).flatMap((v) => [v, 1, v]));
  for (let i = 0; i < 3_000; i++) {
    const [a, b, limit] = [some(), some(), rng.below(8)];
    assert.equal(within(a, b, limit), distance(a, b) <= limit);
  }
});

test('to a parasite that lines programs up, an instruction put first is only one difference', () => {
  const key = program(1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4);
  const shifted = program(9, 9, 9, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4);
  const entered = (aligned: boolean, host: Uint8Array) => Array.from({ length: 2_000 }, (_, seed) =>
    new Parasites({ ...rules, ...(aligned ? { aligned } : {}) }, [key], new Rng(seed)).step(1, () => host).size).reduce((a, b) => a + b);
  assert.equal(entered(true, key), 2_000);
  assert.ok(Math.abs(entered(true, shifted) - 1_000) < 100);
  assert.ok(entered(false, shifted) < 150);
});
