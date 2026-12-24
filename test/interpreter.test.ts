import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OP, assemble } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import { direction, runTurn } from '../src/sim/interpreter.ts';
import type { Cpu, Senses } from '../src/sim/interpreter.ts';
import { Rng } from '../src/sim/rng.ts';

const blind: Senses = { energy: () => 0, food: () => 0, organism: () => 0 };
const cpu = (genome: Genome): Cpu => ({ genome, registers: new Int32Array(8), pc: 0 });
const run = (c: Cpu, steps = 16, senses = blind) => runTurn(c, senses, new Rng(1), steps);

test('data instructions', () => {
  const c = cpu(assemble([[OP.SET, 0, -5], [OP.MOV, 1, 0], [OP.SET, 2, 7], [OP.ADD, 1, 2], [OP.SUB, 0, 2], [OP.EAT]]));
  run(c);
  assert.deepEqual([...c.registers.slice(0, 3)], [-12, 2, 7]);
});

test('arithmetic wraps', () => {
  const c = cpu(assemble([[OP.SET, 1, 1], [OP.ADD, 0, 1]]));
  c.registers[0] = 2147483647;
  run(c, 2);
  assert.equal(c.registers[0], -2147483648);
});

test('jumps are relative and wrap', () => {
  const c = cpu(assemble([[OP.JMP, 0, -1], [OP.NOP], [OP.NOP]]));
  run(c, 1);
  assert.equal(c.pc, 2);
});

test('conditional jumps', () => {
  const cases: [number, number, number][] = [
    [OP.JZ, 0, 2], [OP.JZ, 1, 1], [OP.JGT, 1, 2], [OP.JGT, 0, 1], [OP.JGT, -1, 1],
  ];
  for (const [op, value, expected] of cases) {
    const c = cpu(assemble([[op, 0, 2], [OP.NOP], [OP.NOP]]));
    c.registers[0] = value;
    run(c, 1);
    assert.equal(c.pc, expected, `op ${op} value ${value}`);
  }
});

test('stops at limit without action', () => {
  const c = cpu(assemble([[OP.NOP], [OP.NOP], [OP.NOP]]));
  assert.equal(run(c, 16), null);
  assert.equal(c.pc, 1);
});

test('action ends turn and pc persists', () => {
  const c = cpu(assemble([[OP.EAT], [OP.MOVE, 0]]));
  c.registers[0] = 7;
  assert.deepEqual(run(c), { op: OP.EAT, dir: 0 });
  assert.deepEqual(run(c), { op: OP.MOVE, dir: 2 });
  assert.equal(c.pc, 0);
});

test('directions are normalized', () => {
  assert.equal(direction(-1), 4);
  assert.equal(direction(5), 0);
  assert.equal(direction(-5), 0);
  assert.ok(!Object.is(direction(-5), -0));
});

test('rand respects its bound, including zero', () => {
  const c = cpu(assemble([[OP.RAND, 0, 0], [OP.RAND, 1, 200]]));
  c.registers[0] = 9;
  let max = 0;
  const rng = new Rng(3);
  for (let i = 0; i < 1000; i++) {
    runTurn(c, blind, rng, 2);
    assert.equal(c.registers[0], 0);
    assert.ok(c.registers[1] >= 0 && c.registers[1] < 200);
    max = Math.max(max, c.registers[1]);
  }
  assert.ok(max > 127, 'bound is unsigned');
});

test('senses reach registers', () => {
  const c = cpu(assemble([[OP.ENERGY, 1], [OP.SENSE_FOOD, 2, 0], [OP.SENSE_ORG, 3, 0], [OP.EAT]]));
  c.registers[0] = -1;
  run(c, 16, { energy: () => 77, food: (d) => 100 + d, organism: (d) => 200 + d });
  assert.deepEqual([...c.registers.slice(1, 4)], [77, 104, 204]);
});

test('random genomes never throw', () => {
  const rng = new Rng(99);
  for (let i = 0; i < 10_000; i++) {
    const n = 1 + rng.below(256);
    const c = cpu(Uint8Array.from({ length: n * 3 }, () => rng.below(256)));
    for (let t = 0; t < 20; t++) {
      runTurn(c, blind, rng, 16);
      assert.ok(Number.isInteger(c.pc) && c.pc >= 0 && c.pc < n);
    }
  }
});
