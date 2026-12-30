import assert from 'node:assert/strict';
import { test } from 'node:test';
import { core, reachable } from '../experiments/115-donde-no-miran/core.ts';
import { padded } from '../experiments/114-relleno-que-protege/filler.ts';
import { assemble, OP } from '../src/sim/genome.ts';
import { runTurn } from '../src/sim/interpreter.ts';
import { Rng } from '../src/sim/rng.ts';

const some = (rng: Rng, instructions: number) => Uint8Array.from({ length: instructions * 3 }, () => rng.below(256));

test('what a jump always skips cannot run, and both ways of a condition can', () => {
  assert.deepEqual([...reachable(assemble([[OP.JMP, 0, 2], [OP.NOP], [OP.EAT]]))].sort(), [0, 2]);
  assert.deepEqual([...reachable(assemble([[OP.JZ, 0, 2], [OP.NOP], [OP.EAT]]))].sort(), [0, 1, 2]);
  // The end leads to the start, also backwards.
  assert.deepEqual([...reachable(assemble([[OP.JMP, 0, -1], [OP.NOP], [OP.EAT]]))].sort(), [0, 2]);
});

test('nothing out of reach ever runs, whatever the program senses', () => {
  const rng = new Rng(3);
  for (let i = 0; i < 500; i++) {
    const genome = some(rng, 1 + rng.below(40));
    const live = reachable(genome);
    const cpu = { genome, registers: new Int32Array(8), pc: 0 };
    const senses = { energy: () => rng.below(100), food: () => rng.below(3), organism: () => rng.below(3) };
    for (let step = 0; step < 300; step++) {
      assert.ok(live.has(cpu.pc));
      runTurn(cpu, senses, rng, 1);
    }
  }
});

test('the core is what can run, and filler does not change it', () => {
  const rng = new Rng(4);
  assert.deepEqual(core(assemble([[OP.JMP, 0, 2], [OP.NOP], [OP.EAT]])), assemble([[OP.JMP, 0, 2], [OP.EAT]]));
  for (let i = 0; i < 100; i++) {
    const genome = some(rng, 1 + rng.below(40));
    assert.deepEqual(core(padded(genome, some(rng, 12))), core(padded(genome, some(rng, 12))));
  }
});
