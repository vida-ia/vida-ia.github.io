import assert from 'node:assert/strict';
import { test } from 'node:test';
import { freeRegisters, implant, insertBlock } from '../experiments/implant.ts';
import { FOUNDERS } from '../experiments/founders.ts';
import { reaction } from '../experiments/reaction.ts';
import { loadConfig } from '../src/io/files.ts';
import { OP, assemble } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import { runTurn } from '../src/sim/interpreter.ts';
import { Rng } from '../src/sim/rng.ts';
import { World } from '../src/sim/world.ts';

const config = loadConfig('experiments/baseline.json');

function actions(genome: Genome): string[] {
  const cpu = { genome, registers: new Int32Array(8), pc: 0 };
  const rng = new Rng(1);
  let turn = 0;
  const senses = { energy: () => (turn % 7) * 40, food: () => turn % 3, organism: () => turn % 2 };
  return Array.from({ length: 60 }, () => { turn++; return JSON.stringify(runTurn(cpu, senses, rng, 1000)); });
}

test('a block of NOPs changes nothing wherever it goes', () => {
  const genome = FOUNDERS.armed;
  for (let at = 0; at <= genome.length / 3; at++) {
    const longer = insertBlock(genome, at, assemble([[OP.NOP], [OP.NOP], [OP.NOP]]));
    assert.ok(longer);
    assert.deepEqual(actions(longer), actions(genome), `at ${at}`);
  }
});

test('a jump that would not fit in a byte is refused', () => {
  const genome = assemble([[OP.JMP, 0, 127], ...Array.from({ length: 130 }, () => [OP.NOP] as const)]);
  assert.equal(insertBlock(genome, 1, assemble([[OP.NOP]])), null);
});

test('operands wrap when looking for free registers', () => {
  assert.deepEqual(freeRegisters(assemble([[OP.ADD + 16, 9, 10], [OP.JMP, 3, 1], [OP.RAND, 0, 5]])), [3, 4, 5, 6, 7]);
});

test('registers named only in code that never runs are free', () => {
  const dead = [OP.SET, 7, 1] as const;
  assert.deepEqual(freeRegisters(assemble([[OP.JMP, 0, 2], dead, [OP.JZ, 1, 2], [OP.JMP, 0, -3], [OP.MOVE, 2]])), [0, 3, 4, 5, 6, 7]);
});

test('without two free registers there is no implant', () => {
  assert.equal(implant(assemble([0, 1, 2, 3, 4, 5, 6].map((r) => [OP.SET, r, 1] as const)), 0), null);
});

test('the implant makes the armed founder leave sooner after a bite than its frozen twin', () => {
  const seeds = Array.from({ length: 40 }, (_, i) => i);
  const both = implant(FOUNDERS.armed, 5);
  assert.ok(both);
  assert.equal(both.skittish.filter((byte, i) => byte !== both.frozen[i]).length, 1);
  const saved = (genome: Genome) => reaction(config, genome, seeds)!.saved;
  assert.ok(saved(both.skittish) > saved(both.frozen) + 0.3, `${saved(both.skittish)} ${saved(both.frozen)}`);
});

test('the implant answers to the loss of a bite, not to costs or to the half that a birth takes', () => {
  const { skittish } = implant(assemble([[OP.EAT]]), 0)!;
  const leaves = (loss: number) => {
    const world = new World({ ...config, packetsPerTick: 0 }, 3, []);
    const organism = world.place(skittish, 200, 500, 0);
    let moved = false;
    for (let i = 0; i < 10; i++) world.act(organism);
    organism.energy -= loss;
    for (let i = 0; i < 4; i++) { world.act(organism); moved ||= organism.cell !== 200; }
    return moved;
  };
  assert.deepEqual([0, 10, 30, 60, 240].map(leaves), [false, false, true, false, false]);
});
