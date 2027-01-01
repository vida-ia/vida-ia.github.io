import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Spreading } from '../experiments/144-cada-vez-peores/spreading.ts';
import type { Rules } from '../experiments/144-cada-vez-peores/spreading.ts';
import { Rng } from '../src/sim/rng.ts';

const host = Uint8Array.from([1, 2, 3, 4, 5, 6]);
const other = Uint8Array.from([9, 9, 9, 8, 8, 8]);
const rules: Rules = { fit: 0.5, death: 0, learn: 0, most: 1_000, change: 0, reach: null, width: 10, height: 10 };
const one = (brood: number, cell = 0) => [{ key: host, brood, cell }];

test('a parasite kills its host and leaves there as many young as it inherited', () => {
  const parasites = new Spreading(rules, one(4), new Rng(1));
  const dead = parasites.step(() => host);
  assert.equal(dead.size, 1);
  assert.deepEqual(parasites.all.map((p) => [p.brood, p.cell]), Array(4).fill([4, [...dead][0]]));
});

test('with a fixed number the inherited one does nothing, but it still passes on', () => {
  const parasites = new Spreading({ ...rules, fixed: 2 }, one(7), new Rng(1));
  parasites.step(() => host);
  assert.deepEqual(parasites.all.map((p) => p.brood), [7, 7]);
});

test('the young inherit one more or one fewer, as often, and never under none', () => {
  const parasites = new Spreading({ ...rules, change: 1, fixed: 1_000 }, one(3), new Rng(1));
  parasites.step(() => host);
  const more = parasites.all.filter((p) => p.brood === 4).length;
  assert.equal(parasites.all.filter((p) => p.brood === 2).length + more, 1_000);
  assert.ok(more > 430 && more < 570);
  const none = new Spreading({ ...rules, change: 1, fixed: 50 }, one(0), new Rng(1));
  none.step(() => host);
  assert.ok(none.all.every((p) => p.brood === 0 || p.brood === 1));
});

test('with a reach it moves to a cell at most that far, round the edges', () => {
  const near = new Set<number>();
  const parasites = new Spreading({ ...rules, reach: 1 }, Array.from({ length: 500 }, () => one(1)[0]), new Rng(1));
  parasites.step(() => null);
  for (const p of parasites.all) near.add(p.cell);
  assert.deepEqual([...near].sort((a, b) => a - b), [0, 1, 9, 10, 11, 19, 90, 91, 99]);
  const far = new Spreading(rules, Array.from({ length: 5_000 }, () => one(1)[0]), new Rng(1));
  far.step(() => null);
  assert.equal(new Set(far.all.map((p) => p.cell)).size, 100);
});

test('the learned key is the program of the host, hosts too different are safe and there is a limit', () => {
  const learns = new Spreading({ ...rules, learn: 1, fit: 0.999999, most: 5 }, [{ key: other, brood: 9, cell: 0 }], new Rng(1));
  learns.step(() => host);
  assert.equal(learns.all.length, 5);
  assert.ok(learns.all.every((p) => p.key === host));
  const strange = new Spreading({ ...rules, fit: 0 }, [{ key: other, brood: 9, cell: 0 }], new Rng(1));
  assert.equal(strange.step(() => host).size, 0);
  assert.equal(strange.all.length, 1);
});

test('with a price, the more young it leaves the sooner it dies, and those that leave none die too', () => {
  const lost = (brood: number, more: Partial<Rules>) => {
    const parasites = new Spreading({ ...rules, most: 20_000, death: 0.1, ...more }, Array.from({ length: 10_000 }, () => one(brood)[0]), new Rng(1));
    parasites.step(() => null);
    return 1 - parasites.all.length / 10_000;
  };
  const near = (got: number, wanted: number) => assert.ok(Math.abs(got - wanted) < 0.02, `${got} is not ${wanted}`);
  near(lost(10, {}), 0.1);
  near(lost(5, { price: 5 }), 0.1);
  near(lost(10, { price: 5 }), 0.25);
  near(lost(0, { price: 5 }), 0.05);
  // A number that does nothing costs nothing.
  near(lost(10, { price: 5, fixed: 5 }), 0.1);
});

test('with mixing, that share of the young takes a block of the key of any other parasite, and the learned keys do not mix', () => {
  const keys = (more: Partial<Rules>) => {
    const pair = [{ key: host, brood: 0, cell: 0 }, { key: other, brood: 0, cell: 0 }];
    const parasites = new Spreading({ ...rules, fit: 1e-9, fixed: 2_000, most: 20_000, ...more }, pair, new Rng(1));
    // Only one kills: the other, too different, stays.
    parasites.step(() => host);
    return parasites.all.filter((p) => p.key !== other).map((p) => p.key.join(' '));
  };
  const plain = host.join(' ');
  assert.deepEqual(new Set(keys({})), new Set([plain]));
  assert.deepEqual(new Set(keys({ mix: 0 })), new Set([plain]));
  const mixed = keys({ mix: 1 });
  // Blocks of two instructions from either key, always of the same length.
  assert.deepEqual(new Set(mixed), new Set([plain, other.join(' '), '9 9 9 4 5 6', '1 2 3 8 8 8']));
  // Half of the times it meets one with its own key.
  const own = mixed.filter((key) => key === plain).length / mixed.length;
  assert.ok(Math.abs(own - 1 / 2) < 0.05, String(own));
  const some = keys({ mix: 0.5 });
  assert.ok(Math.abs(some.filter((key) => key === plain).length / some.length - 3 / 4) < 0.05);
  assert.deepEqual(new Set(keys({ mix: 1, learn: 1 })), new Set([plain]));
});

test('with a habit of its own, only the parasites that mix do, and the young inherit it or now and then the other', () => {
  const young = (mixes: boolean, switches: number) => {
    const pair = [{ key: host, brood: 0, cell: 0, mixes }, { key: other, brood: 0, cell: 0, mixes: !mixes }];
    const parasites = new Spreading({ ...rules, fit: 1e-9, fixed: 2_000, most: 20_000, mix: 1, switches }, pair, new Rng(1));
    parasites.step(() => host);
    return parasites.all.filter((p) => p.key !== other);
  };
  const changed = (all: { key: Uint8Array }[]) => all.filter((p) => p.key.join(' ') !== host.join(' ')).length;
  assert.equal(changed(young(false, 0)), 0);
  assert.ok(changed(young(true, 0)) > 800);
  assert.ok(young(true, 0).every((p) => p.mixes === true));
  assert.ok(young(false, 1).every((p) => p.mixes === true));
  const some = young(true, 0.1).filter((p) => !p.mixes).length / 2_000;
  assert.ok(Math.abs(some - 0.1) < 0.03, String(some));
});

test('with scatter, the young are born anywhere, and then move like the rest', () => {
  const cells = (scatter?: true) => {
    const parasites = new Spreading({ ...rules, reach: 1, width: 100, height: 100, fit: 1e-9, fixed: 1_000, most: 20_000, scatter }, [{ key: host, brood: 0, cell: 5_050 }], new Rng(1));
    const [dead] = parasites.step(() => host);
    return { dead, born: new Set(parasites.all.map((p) => p.cell)), parasites };
  };
  const plain = cells();
  assert.deepEqual(plain.born, new Set([plain.dead]));
  const { born, parasites } = cells(true);
  assert.ok(born.size > 900);
  const before = parasites.all.map((p) => p.cell);
  parasites.step(() => null);
  const away = (a: number, b: number) => Math.min(Math.abs(a - b), 100 - Math.abs(a - b));
  assert.ok(parasites.all.every((p, i) => away(p.cell % 100, before[i] % 100) <= 1 && away(Math.floor(p.cell / 100), Math.floor(before[i] / 100)) <= 1));
});
