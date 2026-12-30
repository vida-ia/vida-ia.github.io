import assert from 'node:assert/strict';
import { test } from 'node:test';
import { padded } from '../experiments/114-relleno-que-protege/filler.ts';
import { assemble, OP } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import { runTurn } from '../src/sim/interpreter.ts';
import { Rng } from '../src/sim/rng.ts';

/** The first instructions of the original that run, one by one, with senses that change; the filler must stay out. */
function trace(genome: Genome, count: number, seed: number): string {
  const [rng, chance] = [new Rng(seed), new Rng(seed + 1)];
  const cpu = { genome, registers: new Int32Array(8), pc: 0 };
  const senses = { energy: () => chance.below(100), food: () => chance.below(3), organism: () => chance.below(3) };
  const seen: number[] = [];
  for (let step = 0; step < 400; step++) {
    assert.ok(cpu.pc <= count, 'the filler runs');
    if (cpu.pc < count) seen.push(cpu.pc);
    runTurn(cpu, senses, rng, 1);
  }
  return seen.slice(0, 180).join();
}

test('a program does the same with filler, wherever its jumps go', () => {
  const rng = new Rng(7);
  const some = (instructions: number) => Uint8Array.from({ length: instructions * 3 }, () => rng.below(256));
  for (let i = 0; i < 500; i++) {
    const genome = some(1 + rng.below(60));
    const count = genome.length / 3;
    assert.equal(trace(padded(genome, some(12)), count, i), trace(genome, count, i));
  }
});

test('filler adds its own length and the jump over it, and leaves the original alone', () => {
  const genome = assemble([[OP.EAT], [OP.JMP, 0, -3]]);
  const before = genome.slice();
  assert.equal(padded(genome, new Uint8Array(36)).length / 3, 2 + 1 + 12);
  assert.deepEqual(genome, before);
});
