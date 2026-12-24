import assert from 'node:assert/strict';
import { test } from 'node:test';
import { graft } from '../experiments/graft.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import { Rng } from '../src/sim/rng.ts';
import { World } from '../src/sim/world.ts';
import { baseline } from './helpers.ts';

const NOP = assemble([[OP.NOP]]);
const ops = (genome: Uint8Array) => Array.from(genome).filter((_, i) => i % 3 === 0);

test('each graft adds four instructions at the same random place', () => {
  const grafts = (['inert', 'blind', 'guided'] as const).map((kind) => graft(ANCESTOR, kind, new Rng(4)));
  for (const g of grafts) assert.equal(g.length, ANCESTOR.length + 12);
  const start = ops(grafts[0]).findIndex((op, i) => op === OP.RAND && ops(grafts[0])[i + 1] === OP.SENSE_ORG);
  assert.deepEqual(ops(grafts[0]).slice(start, start + 4), [OP.RAND, OP.SENSE_ORG, OP.JZ, OP.NOP]);
  assert.deepEqual(ops(grafts[1]).slice(start, start + 4), [OP.RAND, OP.NOP, OP.NOP, OP.ATTACK]);
  assert.deepEqual(ops(grafts[2]).slice(start, start + 4), [OP.RAND, OP.SENSE_ORG, OP.JZ, OP.ATTACK]);
  for (const g of grafts) {
    assert.deepEqual([...g.subarray(0, start * 3), ...g.subarray(start * 3 + 12)], [...ANCESTOR]);
  }
});

test('grafts use registers that the genome leaves free', () => {
  // The ancestor uses r0, r1 and r2.
  for (let seed = 0; seed < 50; seed++) {
    const g = graft(ANCESTOR, 'guided', new Rng(seed));
    const at = ops(g).indexOf(OP.SENSE_ORG) * 3;
    const [seen, dir] = [g[at + 1], g[at + 2]];
    assert.ok(seen > 2 && dir > 2 && seen !== dir, `${seen} ${dir}`);
    assert.equal(g[at - 2], dir);
    assert.equal(g[at + 4], seen);
    assert.equal(g[at + 7], dir);
  }
});

function turns(kind: 'inert' | 'blind' | 'guided', neighbours: boolean) {
  const w = new World({ ...baseline, width: 5, height: 5, packetsPerTick: 0, basalCost: 0 }, 1, []);
  const thief = w.place(graft(NOP, kind, new Rng(1)), 12, 1000, 0);
  if (neighbours) for (const cell of [7, 11, 13, 17]) w.place(NOP, cell, 1000, 1);
  for (let i = 0; i < 10; i++) w.act(thief);
  return { stolen: w.totals.stolen, energy: thief.energy };
}

test('only armed grafts steal, and only the blind one wastes attacks on empty cells', () => {
  assert.equal(turns('inert', true).stolen, 0);
  assert.ok(turns('blind', true).stolen > 0);
  assert.equal(turns('guided', true).stolen, 150);
  assert.equal(turns('guided', false).energy, turns('inert', false).energy);
  assert.ok(turns('blind', false).energy < turns('guided', false).energy);
});
