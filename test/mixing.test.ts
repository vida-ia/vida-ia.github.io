import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { parseConfig, withoutMutation } from '../src/sim/config.ts';
import type { Genome } from '../src/sim/genome.ts';
import { likeness, mix } from '../src/sim/mixing.ts';
import { Rng } from '../src/sim/rng.ts';
import { World } from '../src/sim/world.ts';
import { energyBalance } from './helpers.ts';

const baseline = JSON.parse(readFileSync(new URL('../experiments/baseline.json', import.meta.url), 'utf8'));
const seeds = Array.from({ length: 300 }, (_, i) => i);
const filled = (instructions: number, byte: number): Genome => new Uint8Array(instructions * 3).fill(byte);

test('mixing copies one block of whole instructions from the same place of the partner', () => {
  const [parent, partner] = [filled(10, 1), filled(6, 2)];
  const starts = new Set<number>();
  const sizes = new Set<number>();
  for (const seed of seeds) {
    const child = mix(parent, partner, new Rng(seed));
    assert.equal(child.length, parent.length);
    const text = Array.from({ length: 10 }, (_, i) => new Set(child.slice(i * 3, i * 3 + 3)))
      .map((bytes) => { assert.equal(bytes.size, 1); return [...bytes][0]; }).join('');
    assert.match(text, /^1*2+1*$/);
    assert.equal(text.slice(6), '1111');
    starts.add(text.indexOf('2'));
    sizes.add(text.split('2').length - 1);
  }
  assert.deepEqual([...starts].sort(), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual([...sizes].sort(), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([parent, partner], [filled(10, 1), filled(6, 2)]);
});

test('a longer partner only lends what fits, and an equal one changes nothing', () => {
  for (const seed of seeds) {
    assert.equal(mix(filled(4, 1), filled(9, 2), new Rng(seed)).length, 12);
    assert.deepEqual(mix(ANCESTOR, ANCESTOR, new Rng(seed)), ANCESTOR);
  }
});

test('a birth mixes with a neighbour of the parent, only if there is one and as often as asked', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 5, height: 5, packetsPerTick: 0 };
  // Always tries to reproduce to the north; the padding tells the two programs apart.
  const program = (padding: number): Genome => Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(padding)]);
  const child = (seed: number, mixRate?: number, company = true) => {
    const world = new World({ ...quiet, ...(mixRate === undefined ? {} : { mixRate }) }, seed, []);
    const parent = world.place(program(0), 12, 200, 0);
    if (company) for (const cell of [11, 13, 17]) world.place(program(16), cell, 200, 1);
    world.act(parent);
    return world.organismAt(7)!.genome;
  };
  const changed = (mixRate?: number, company?: boolean) =>
    seeds.filter((seed) => child(seed, mixRate, company).some((byte, i) => byte !== program(0)[i])).length;
  assert.equal(changed(), 0);
  assert.equal(changed(0), 0);
  assert.equal(changed(1, false), 0);
  assert.ok(changed(1) > 150);
  assert.ok(changed(0.2) > 15 && changed(0.2) < 100);
});

test('every mixed birth is told to the observer, with both parents', () => {
  const world = new World({ ...parseConfig(baseline), mixRate: 1 }, 7, Array(100).fill(ANCESTOR));
  let mixed = 0;
  world.observer = {
    ate: () => {}, attacked: () => {},
    mixed: (parent, partner) => { mixed++; assert.notEqual(parent, partner); assert.ok(partner.alive); },
  };
  for (let i = 0; i < 300; i++) world.step();
  assert.ok(mixed > 0 && mixed < world.totals.births);
});

test('with partners from the whole world, a parent without neighbours also mixes', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1 };
  const program = (padding: number): Genome => Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(padding)]);
  const partners = (mixAnywhere?: true) => seeds.map((seed) => {
    const world = new World({ ...quiet, ...(mixAnywhere ? { mixAnywhere } : {}) }, seed, []);
    const parent = world.place(program(0), 40, 200, 0);
    for (const cell of [0, 8, 72]) world.place(program(16), cell, 200, 1);
    const found: number[] = [];
    world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, partner) => { found.push(partner.cell); } };
    world.act(parent);
    assert.equal(world.totals.births, 1);
    return found[0] ?? null;
  });
  assert.deepEqual(new Set(partners()), new Set([null]));
  // It can also pick itself, and then there is no partner.
  assert.deepEqual(new Set(partners(true)), new Set([0, 8, 72, null]));
  assert.throws(() => parseConfig({ ...baseline, mixAnywhere: true }), /unknown config key: mixAnywhere/);
});

test('with partners from the same zone, nobody mixes with the other side', () => {
  const zones = Array.from({ length: 3 }, () => ({ packetsPerTick: 0, packetEnergy: 10 }));
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, zones, mixRate: 1, mixAnywhere: 'zone' as const };
  const program = (padding: number): Genome => Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(padding)]);
  const partners = seeds.map((seed) => {
    const world = new World(quiet, seed, []);
    const parent = world.place(program(0), 40, 200, 0);
    // Cell 8 is in the eastern zone; the others share the middle one with the parent.
    for (const cell of [3, 8, 75]) world.place(program(16), cell, 200, 1);
    const found: number[] = [];
    world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, partner) => { found.push(partner.cell); } };
    world.act(parent);
    assert.equal(world.totals.births, 1);
    return found[0] ?? null;
  });
  assert.deepEqual(new Set(partners), new Set([3, 75, null]));
});

test('with partners among the breeders, only those who had a child lend their program, once per child', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: 'breeders' as const };
  const breeder = (padding: number): Genome => Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(padding)]);
  const partners = seeds.map((seed) => {
    const world = new World(quiet, seed, []);
    const found: string[] = [];
    world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, partner) => { found.push(`${partner.cell} ${partner.alive}`); } };
    // The first one has nobody to choose; someone sterile is also around.
    world.place(new Uint8Array(30), 80, 200, 2);
    const first = world.place(breeder(16), 40, 200, 0);
    world.act(first);
    assert.deepEqual(found, []);
    if (seed % 2) world.clear((cell) => cell === 40);
    world.act(world.place(breeder(0), 20, 200, 1));
    return found.join();
  });
  // Someone who died after having a child still counts.
  assert.deepEqual(new Set(partners), new Set(['40 true', '40 false']));
});

test('likeness is the share of equal whole instructions in the same place, over the longer program', () => {
  assert.equal(likeness(filled(10, 1), filled(10, 1)), 1);
  assert.equal(likeness(filled(10, 1), filled(10, 2)), 0);
  assert.equal(likeness(filled(5, 1), filled(10, 1)), 0.5);
  assert.equal(likeness(filled(10, 1), filled(5, 1)), 0.5);
  const almost = filled(4, 1);
  almost[4] = 9;
  assert.equal(likeness(filled(4, 1), almost), 0.75);
});

test('a choosy parent takes the most alike of the candidates it meets, and never itself', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: true as const };
  const program = (padding: number): Genome => Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(padding)]);
  const alike = (mixAmong?: number) => {
    const found = seeds.map((seed) => {
      const world = new World({ ...quiet, ...(mixAmong === undefined ? {} : { mixAmong }) }, seed, []);
      const parent = world.place(program(0), 40, 200, 0);
      world.place(program(0), 8, 200, 1);
      world.place(program(16), 72, 200, 1);
      const partners: number[] = [];
      world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, partner) => { partners.push(partner.cell); } };
      world.act(parent);
      assert.equal(world.totals.births, 1);
      return partners[0] ?? null;
    });
    assert.ok(!found.includes(40));
    return found.filter((cell) => cell === 8).length / found.filter((cell) => cell !== null).length;
  };
  assert.ok(Math.abs(alike() - 1 / 2) < 0.1);
  // One candidate in three is the parent itself, which does not count.
  assert.ok(Math.abs(alike(2) - 5 / 8) < 0.08);
  assert.ok(alike(12) > 0.98);
  assert.throws(() => alike(0), /mixAmong/);
  assert.throws(() => new World({ ...quiet, mixAnywhere: 'zone', mixAmong: 2 }, 1, []), /mixAmong/);
  assert.throws(() => parseConfig({ ...baseline, mixAmong: 2 }), /unknown config key: mixAmong/);
});

test('an organism can have its own number of candidates, and the child takes it from either parent', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: true as const, mixAmong: 1 };
  const program = (padding: number): Genome => Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(padding)]);
  const births = (own?: number, others?: number) => seeds.map((seed) => {
    const world = new World(quiet, seed, []);
    const parent = world.place(program(0), 40, 200, 0);
    const [alike, different] = [world.place(program(0), 8, 200, 1), world.place(program(16), 72, 200, 1)];
    if (own !== undefined) parent.among = own;
    if (others !== undefined) alike.among = different.among = others;
    let partner: number | null = null;
    world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, met) => { partner = met.cell; } };
    world.act(parent);
    return { partner, among: world.organisms().find((o) => o.parentId === parent.id)!.among };
  });
  const share = (list: ReturnType<typeof births>, ok: (birth: ReturnType<typeof births>[number]) => boolean) => list.filter(ok).length / list.length;
  const choosy = births(12, 1);
  assert.ok(share(choosy, (b) => b.partner === 8) > 0.98);
  assert.ok(Math.abs(share(choosy, (b) => b.among === 12) - 1 / 2) < 0.1);
  assert.deepEqual(new Set(choosy.map((b) => b.among)), new Set([1, 12]));
  // Without candidates there is no partner, and the child is like its mother.
  assert.deepEqual(new Set(births(0, 1).map((b) => `${b.partner} ${b.among}`)), new Set(['null 0']));
  assert.deepEqual(new Set(births().map((b) => b.among)), new Set([undefined]));
});

test('the most alike can also be looked for among the breeders, and the sterile are never met', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: 'breeders' as const };
  const program = (padding: number): Genome => Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(padding)]);
  const alike = (mixAmong: number) => {
    const found = seeds.map((seed) => {
      const world = new World({ ...quiet, mixAmong }, seed, []);
      // As alike as the program allows, but it never has a child.
      world.place(Uint8Array.from([0, 0, 0, 15, 0, 0, ...Array(24).fill(0)]), 60, 200, 2);
      for (const [padding, cell] of [[0, 8], [16, 72]]) world.act(world.place(program(padding), cell, 200, 1));
      const partners: number[] = [];
      world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, partner) => { partners.push(partner.cell); } };
      world.act(world.place(program(0), 40, 200, 0));
      assert.equal(partners.length, 1);
      return partners[0];
    });
    assert.deepEqual(found.filter((cell) => cell !== 8 && cell !== 72), []);
    return found.filter((cell) => cell === 8).length / found.length;
  };
  assert.ok(Math.abs(alike(1) - 1 / 2) < 0.1);
  assert.ok(alike(12) > 0.98);
});

test('the mother pays for each candidate after the first, up to what it has left', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: true as const, mixAmong: 1 };
  const program = Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]);
  const birth = (mixCost: number | undefined, among: number) => {
    const world = new World({ ...quiet, ...(mixCost === undefined ? {} : { mixCost }) }, 1, []);
    const mother = world.place(program, 40, 200, 0);
    mother.among = among;
    world.place(program, 8, 200, 1);
    world.act(mother);
    assert.equal(world.totals.births, 1);
    assert.equal(energyBalance(world), 0);
    return { mother: mother.energy, alive: mother.alive, child: world.organisms().find((o) => o.parentId === mother.id)!.energy };
  };
  const free = birth(undefined, 10);
  assert.deepEqual(birth(3, 1), free);
  assert.deepEqual(birth(3, 0.5), free);
  assert.deepEqual(birth(3, 10), { ...free, mother: free.mother - 27 });
  assert.deepEqual(birth(100, 10), { ...free, mother: 0, alive: false });
  assert.throws(() => birth(-1, 10), /mixCost/);
  // Only the total is rounded: energy goes in whole units.
  assert.deepEqual(birth(1 / 3, 10), { ...free, mother: free.mother - 3 });
  assert.deepEqual(birth(0.4, 10), { ...free, mother: free.mother - 4 });
  assert.throws(() => birth(NaN, 10), /mixCost/);
  assert.throws(() => birth(Infinity, 10), /mixCost/);
  assert.throws(() => parseConfig({ ...baseline, mixCost: 1 }), /unknown config key: mixCost/);
});

test('the number of candidates can change by one at a birth, and never goes below one', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: true as const, mixAmong: 1 };
  const program = Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]);
  const children = (own: number, amongRate?: number) => seeds.map((seed) => {
    const world = new World({ ...quiet, ...(amongRate === undefined ? {} : { amongRate }) }, seed, []);
    const mother = world.place(program, 40, 200, 0);
    mother.among = own;
    world.place(program, 8, 200, 1).among = own;
    world.act(mother);
    assert.equal(mother.among, own);
    return world.organisms().find((o) => o.parentId === mother.id)!.among!;
  });
  const share = (list: number[], value: number) => list.filter((v) => v === value).length / list.length;
  assert.deepEqual(new Set(children(5)), new Set([5]));
  const always = children(5, 1);
  assert.deepEqual(new Set(always), new Set([4, 6]));
  assert.ok(Math.abs(share(always, 6) - 1 / 2) < 0.1);
  assert.ok(Math.abs(share(children(5, 0.2), 5) - 0.8) < 0.08);
  assert.deepEqual(new Set(children(1, 1)), new Set([1, 2]));
  assert.throws(() => children(5, 1.5), /amongRate/);
  assert.throws(() => parseConfig({ ...baseline, amongRate: 0.1 }), /unknown config key: amongRate/);
});

test('blind choice meets as many and pays the same, but keeps one at random', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: true as const, mixAmong: 12, mixCost: 1 };
  const program = (padding: number): Genome => Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(padding)]);
  const births = (mixBlind?: true) => seeds.map((seed) => {
    const world = new World({ ...quiet, ...(mixBlind ? { mixBlind } : {}) }, seed, []);
    const mother = world.place(program(0), 40, 200, 0);
    world.place(program(0), 8, 200, 1);
    world.place(program(16), 72, 200, 1);
    let partner = -1;
    world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, met) => { partner = met.cell; } };
    world.act(mother);
    return { partner, energy: mother.energy };
  });
  const [seeing, blind] = [births(), births(true)];
  const alike = (list: typeof seeing) => list.filter((b) => b.partner === 8).length / list.length;
  assert.ok(alike(seeing) > 0.98);
  assert.ok(Math.abs(alike(blind) - 1 / 2) < 0.1);
  assert.deepEqual(new Set(blind.map((b) => b.energy)), new Set(seeing.map((b) => b.energy)));
  assert.throws(() => parseConfig({ ...baseline, mixBlind: true }), /unknown config key: mixBlind/);
});

test('without the option nothing changes, and files cannot set it', () => {
  const run = (extra: object) => {
    const world = new World({ ...parseConfig(baseline), ...extra }, 7, Array(20).fill(ANCESTOR));
    for (let i = 0; i < 300; i++) world.step();
    return [world.totals, world.organisms().length];
  };
  assert.deepEqual(run({ mixRate: undefined }), run({}));
  assert.throws(() => run({ mixRate: 1.5 }), /mixRate/);
  assert.throws(() => parseConfig({ ...baseline, mixRate: 0 }), /unknown config key: mixRate/);
});

test('the nearest partner is the closest of the living in steps, across the edges, at random if tied, and there is always one', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: 'nearest' as const };
  const met = (others: number[], dead: number[] = []) => new Set(seeds.map((seed) => {
    const world = new World(quiet, seed, []);
    let found: number | null = null;
    world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, partner) => { found = partner.cell; } };
    for (const cell of [...others, ...dead]) world.place(new Uint8Array(30), cell, 200, 1);
    world.clear((cell) => dead.includes(cell));
    world.act(world.place(Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]), 0, 200, 0));
    return found;
  }));
  // From the corner, 80 is two steps away across both edges, 20 is four, and 40 is eight.
  assert.deepEqual(met([40, 20, 80]), new Set([80]));
  assert.deepEqual(met([40, 20], [80]), new Set([20]));
  assert.deepEqual(met([40]), new Set([40]));
  assert.deepEqual(met([2, 18, 40]), new Set([2, 18]));
  assert.deepEqual(met([]), new Set([null]));
});

test('partners from the own side are any of the living whose founder number is even or odd like that of the parent', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: 'side' as const };
  const met = (others: [cell: number, founder: number][]) => new Set(seeds.map((seed) => {
    const world = new World(quiet, seed, []);
    let found: number | null = null;
    world.observer = { ate: () => {}, attacked: () => {}, mixed: (_, partner) => { found = partner.cell; } };
    for (const [cell, founder] of others) world.place(new Uint8Array(30), cell, 200, founder);
    world.act(world.place(Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]), 0, 200, 3));
    return found;
  }));
  // Null is the parent drawing itself, as with partners from the whole world.
  assert.deepEqual(met([[40, 1], [20, 5], [80, 2], [60, 0]]), new Set([40, 20, null]));
  assert.deepEqual(met([[80, 2], [60, 0]]), new Set([null]));
});

test('with only the even side mixing, parents with an odd founder number breed alone', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: 'side' as const };
  const births = (founder: number, mixOnly?: 'even') => seeds.filter((seed) => {
    const world = new World({ ...quiet, ...(mixOnly ? { mixOnly } : {}) }, seed, []);
    let mixed = false;
    world.observer = { ate: () => {}, attacked: () => {}, mixed: () => { mixed = true; } };
    for (const cell of [40, 20, 80, 60]) world.place(new Uint8Array(30), cell, 200, cell === 60 ? 1 - founder : founder);
    world.act(world.place(Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]), 0, 200, founder));
    return mixed;
  }).length;
  assert.equal(births(1, 'even'), 0);
  assert.ok(births(1) > 0);
  // The even side does as if the option were not there.
  assert.ok(births(0) > 0);
  assert.equal(births(0, 'even'), births(0));
  assert.throws(() => parseConfig({ ...baseline, mixOnly: 'even' }), /unknown config key: mixOnly/);
});

test('children of parents with an odd founder number can mutate at their own rates', () => {
  const still = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0 };
  const oddRates = { byteMutationRate: 1, insertRate: 0, deleteRate: 0, duplicateRate: 0 };
  const changed = (founder: number, extra: object) => seeds.filter((seed) => {
    const world = new World({ ...still, ...extra }, seed, []);
    const mother = world.place(Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]), 0, 200, founder);
    world.act(mother);
    const child = world.organisms().find((o) => o !== mother);
    return child !== undefined && child.genome.join() !== mother.genome.join();
  }).length;
  assert.equal(changed(1, {}), 0);
  assert.equal(changed(0, { oddRates }), 0);
  assert.ok(changed(1, { oddRates }) > 0);
  assert.throws(() => parseConfig({ ...baseline, oddRates }), /unknown config key: oddRates/);
});

test('some children can change to the other side of founder numbers', () => {
  const still = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0 };
  const sides = (founder: number, extra: object) => seeds.map((seed) => {
    const world = new World({ ...still, ...extra }, seed, []);
    const mother = world.place(Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]), 0, 200, founder);
    world.act(mother);
    return world.organisms().find((o) => o !== mother)?.founder;
  }).filter((f) => f !== undefined);
  assert.ok(sides(6, {}).length > 0);
  assert.ok(sides(6, {}).every((f) => f === 6));
  assert.ok(sides(6, { switchRate: 1 }).every((f) => f === 7));
  assert.ok(sides(7, { switchRate: 1 }).every((f) => f === 6));
  assert.throws(() => parseConfig({ ...baseline, switchRate: 1 }), /unknown config key: switchRate/);
});

test('parents with an odd founder number can mix less often than the others', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixAnywhere: 'side' as const };
  const many = Array.from({ length: 200 }, (_, i) => i);
  const births = (founder: number, extra: object) => many.filter((seed) => {
    const world = new World({ ...quiet, ...extra }, seed, []);
    let mixed = false;
    world.observer = { ate: () => {}, attacked: () => {}, mixed: () => { mixed = true; } };
    for (const cell of [40, 20, 80, 60]) world.place(new Uint8Array(30), cell, 200, founder);
    world.act(world.place(Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]), 0, 200, founder));
    return mixed;
  }).length;
  const all = births(1, { mixRate: 1 });
  const half = births(1, { mixRate: 1, oddMixRate: 0.5 });
  assert.ok(half > all * 0.3 && half < all * 0.7);
  assert.equal(births(1, { mixRate: 1, oddMixRate: 0 }), 0);
  assert.equal(births(0, { mixRate: 1, oddMixRate: 0 }), births(0, { mixRate: 1 }));
  assert.throws(() => parseConfig({ ...baseline, oddMixRate: 0 }), /unknown config key: oddMixRate/);
});

test('with a dose of its own, a parent mixes that share of its births and its children inherit it, one tenth up or down now and then', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: true as const };
  const program: Genome = Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]);
  const births = (dose: number | undefined, doseRate: number | undefined) => seeds.map((seed) => {
    const world = new World({ ...quiet, doseRate }, seed, []);
    const parent = world.place(program, 40, 200, 0);
    // Nine others, so that it seldom meets itself.
    for (let i = 0; i < 9; i++) world.place(program, i, 200, 1);
    if (dose !== undefined) parent.dose = dose;
    let mixed = false;
    world.observer = { ate: () => {}, attacked: () => {}, mixed: () => { mixed = true; } };
    world.act(parent);
    return { mixed, dose: world.organisms().find((o) => o.parentId === parent.id)!.dose };
  });
  const share = (list: ReturnType<typeof births>) => list.filter((b) => b.mixed).length / list.length;
  assert.equal(share(births(0, 0)), 0);
  assert.ok(Math.abs(share(births(3, 0)) - 0.3 * 0.9) < 0.08);
  assert.ok(Math.abs(share(births(10, 0)) - 0.9) < 0.06);
  assert.equal(share(births(undefined, 0)), share(births(undefined, undefined)));
  assert.deepEqual(new Set(births(3, 0).map((b) => b.dose)), new Set([3]));
  assert.deepEqual(new Set(births(3, 1).map((b) => b.dose)), new Set([2, 4]));
  assert.deepEqual(new Set(births(0, 1).map((b) => b.dose)), new Set([0, 1]));
  assert.deepEqual(new Set(births(10, 1).map((b) => b.dose)), new Set([9, 10]));
  assert.deepEqual(new Set(births(undefined, 1).map((b) => b.dose)), new Set([undefined]));
});

test('with bornAnywhere the young appear in any free cell, only if there was room next to the mother, and nothing else changes at birth', () => {
  const run = (bornAnywhere: true | undefined) => seeds.flatMap((seed) => {
    const world = new World({ ...withoutMutation(parseConfig(baseline)), bornAnywhere }, seed, [ANCESTOR]);
    while (world.totals.births === 0 && world.tick < 2_000) world.step();
    const all = world.organisms();
    const child = all.find((o) => o.parentId !== null);
    if (!child) return [];
    assert.equal(new Set(all.map((o) => o.cell)).size, all.length);
    assert.equal(world.organismAt(child.cell), child);
    assert.deepEqual(child.genome, ANCESTOR);
    return [{ child, mother: all.find((o) => o.id === child.parentId) }];
  });
  const beside = (births: ReturnType<typeof run>) => births.filter(({ child, mother }) => {
    if (!mother) return false;
    const size = baseline.width;
    const away = (a: number, b: number) => Math.min(Math.abs(a - b), size - Math.abs(a - b));
    return away(child.cell % size, mother.cell % size) + away(Math.floor(child.cell / size), Math.floor(mother.cell / size)) <= 2;
  }).length;
  const near = run(undefined);
  const far = run(true);
  assert.ok(near.length > 250);
  assert.equal(far.length, near.length);
  assert.ok(beside(near) > 250, String(beside(near)));
  assert.ok(beside(far) < 10, String(beside(far)));
  // Surrounded, it has no young, although there are free cells.
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, bornAnywhere: true as const };
  const program: Genome = Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]);
  const born = (around: number[]) => {
    const world = new World(quiet, 1, []);
    const parent = world.place(program, 40, 200, 0);
    for (const cell of around) world.place(new Uint8Array(30), cell, 200, 0);
    world.act(parent);
    return world.totals.births;
  };
  assert.equal(born([]), 1);
  assert.equal(born([31, 39, 41, 49]), 0);
});

test('with bornAnywhere for the even ones, only the young of parents whose founder number is even are born far away', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 90, height: 90, packetsPerTick: 0, bornAnywhere: 'even' as const };
  const program: Genome = Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]);
  const beside = (founder: number) => seeds.filter((seed) => {
    const world = new World(quiet, seed, []);
    const parent = world.place(program, 4_000, 200, founder);
    world.act(parent);
    const child = world.organisms().find((o) => o.parentId === parent.id)!;
    return [1, 2, 3, 4].some((dir) => world.neighbour(parent.cell, dir) === child.cell);
  }).length;
  assert.equal(beside(1), seeds.length);
  assert.ok(beside(0) < 5);
});

test('with farLoss that share of the young born far away is lost with its energy, and none of the others', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 90, height: 90, packetsPerTick: 0, bornAnywhere: 'even' as const };
  const program: Genome = Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]);
  const born = (founder: number, farLoss: number | undefined) => seeds.filter((seed) => {
    const world = new World({ ...quiet, farLoss }, seed, []);
    const parent = world.place(program, 4_000, 200, founder);
    world.act(parent);
    // The mother pays the same whether the young is lost or not.
    assert.ok(parent.energy > 0 && parent.energy <= 100);
    assert.equal(energyBalance(world), 0);
    assert.equal(world.totals.births, world.organisms().length - 1);
    return world.totals.births === 1;
  }).length / seeds.length;
  assert.equal(born(0, undefined), 1);
  assert.equal(born(0, 0), 1);
  assert.equal(born(0, 1), 0);
  assert.equal(born(1, 1), 1);
  assert.ok(Math.abs(born(0, 0.4) - 0.6) < 0.08);
  assert.throws(() => new World({ ...quiet, farLoss: 1.1 }, 1, []), /farLoss/);
});

test('with an afar of its own, a parent sends that share of its young far away and its children inherit it, one tenth up or down now and then', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 90, height: 90, packetsPerTick: 0 };
  const program: Genome = Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]);
  const births = (afar: number | undefined, afarRate: number | undefined, farLoss = 0) => seeds.map((seed) => {
    const world = new World({ ...quiet, afarRate, farLoss }, seed, []);
    const parent = world.place(program, 4_000, 200, 0);
    if (afar !== undefined) parent.afar = afar;
    world.act(parent);
    assert.equal(energyBalance(world), 0);
    const child = world.organisms().find((o) => o.parentId === parent.id);
    return { born: child !== undefined, far: child !== undefined && ![1, 2, 3, 4].some((dir) => world.neighbour(parent.cell, dir) === child.cell), afar: child?.afar };
  });
  const share = (list: ReturnType<typeof births>, of: 'born' | 'far') => list.filter((b) => b[of]).length / list.length;
  assert.equal(share(births(0, 0), 'far'), 0);
  assert.ok(Math.abs(share(births(3, 0), 'far') - 0.3) < 0.08);
  assert.ok(share(births(10, 0), 'far') > 0.97);
  assert.equal(share(births(undefined, 0), 'far'), 0);
  // Only those sent far away can be lost.
  assert.equal(share(births(0, 0, 1), 'born'), 1);
  assert.equal(share(births(10, 0, 1), 'born'), 0);
  assert.deepEqual(new Set(births(3, 0).map((b) => b.afar)), new Set([3]));
  assert.deepEqual(new Set(births(3, 1).map((b) => b.afar)), new Set([2, 4]));
  assert.deepEqual(new Set(births(0, 1).map((b) => b.afar)), new Set([0, 1]));
  assert.deepEqual(new Set(births(10, 1).map((b) => b.afar)), new Set([9, 10]));
  assert.deepEqual(new Set(births(undefined, 1).map((b) => b.afar)), new Set([undefined]));
});

test('with mixLoss that share of the mixed young is lost with its energy, and none of the others', () => {
  const quiet = { ...withoutMutation(parseConfig(baseline)), width: 9, height: 9, packetsPerTick: 0, mixRate: 1, mixAnywhere: true as const };
  const program: Genome = Uint8Array.from([1, 0, 1, 15, 0, 0, ...Array(24).fill(0)]);
  const births = (dose: number, mixLoss: number | undefined) => {
    const seen = seeds.map((seed) => {
      const world = new World({ ...quiet, mixLoss }, seed, []);
      const parent = world.place(program, 40, 200, 0);
      for (let i = 0; i < 9; i++) world.place(program, i, 200, 1);
      parent.dose = dose;
      let mixed = false;
      world.observer = { ate: () => {}, attacked: () => {}, mixed: () => { mixed = true; } };
      world.act(parent);
      // The mother pays the same whether the young is lost or not.
      assert.ok(parent.energy > 0 && parent.energy <= 100);
      assert.equal(energyBalance(world), 0);
      const born = world.organisms().some((o) => o.parentId === parent.id);
      assert.equal(world.totals.births, born ? 1 : 0);
      return { mixed, born };
    });
    const share = (list: typeof seen) => (list.length === 0 ? null : list.filter((b) => b.born).length / list.length);
    return { mixed: share(seen.filter((b) => b.mixed)), others: share(seen.filter((b) => !b.mixed)) };
  };
  assert.deepEqual(births(5, undefined), { mixed: 1, others: 1 });
  assert.deepEqual(births(5, 1), { mixed: 0, others: 1 });
  assert.deepEqual(births(0, 1), { mixed: null, others: 1 });
  const some = births(10, 0.4);
  assert.ok(Math.abs(some.mixed! - 0.6) < 0.08);
  assert.equal(some.others, 1);
  assert.throws(() => new World({ ...quiet, mixLoss: -0.1 }, 1, []), /mixLoss/);
});
