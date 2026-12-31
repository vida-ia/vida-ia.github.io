import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reachable } from '../experiments/115-donde-no-miran/core.ts';
import { trimmed } from '../experiments/143-sin-relleno/trimmed.ts';
import { OP } from '../src/sim/genome.ts';
import { runTurn } from '../src/sim/interpreter.ts';
import type { Cpu, Senses } from '../src/sim/interpreter.ts';
import { Rng } from '../src/sim/rng.ts';

const cpu = (genome: Uint8Array): Cpu => ({ genome, registers: new Int32Array(8), pc: 0 });
/** Actions of the first turns, with senses that depend only on how many times they were asked. */
const life = (genome: Uint8Array) => {
  const body = cpu(genome);
  const rng = new Rng(7);
  let asked = 0;
  const senses: Senses = { energy: () => (asked++ * 13) % 50, food: (dir) => (asked++ + dir) % 3, organism: (dir) => (asked++ * dir) % 2 };
  return Array.from({ length: 200 }, () => runTurn(body, senses, rng, 32));
};

test('drops what never runs and moves the jumps', () => {
  const genome = Uint8Array.from([OP.JMP, 0, 3, OP.SET, 1, 1, OP.SET, 2, 2, OP.EAT, 0, 0, OP.JMP, 0, 252]);
  assert.deepEqual([...trimmed(genome)], [OP.JMP, 0, 1, OP.EAT, 0, 0, OP.JMP, 0, 254]);
});

test('leaves alone a program without anything dead', () => {
  const genome = Uint8Array.from([OP.EAT, 0, 0, OP.MOVE, 1, 0]);
  assert.deepEqual([...trimmed(genome)], [...genome]);
});

test('random programs live the same, with everything that is left alive', () => {
  const rng = new Rng(3);
  let shorter = 0;
  for (let i = 0; i < 500; i++) {
    const genome = Uint8Array.from({ length: (1 + rng.below(256)) * 3 }, () => rng.below(256));
    const less = trimmed(genome);
    assert.equal(less.length / 3, reachable(genome).size);
    assert.equal(reachable(less).size, less.length / 3);
    if (less.length < genome.length) shorter++;
    assert.deepEqual(life(less), life(genome));
  }
  assert.ok(shorter > 100);
});
