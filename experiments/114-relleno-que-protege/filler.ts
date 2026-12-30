import { OP } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';

/** The program with filler after a jump that skips it, so that it never runs. For programs of up to 128 instructions. */
export function padded(genome: Genome, filler: Genome): Genome {
  const count = genome.length / 3;
  const steady = genome.slice();
  // Jumps past either end go round, so they must be told where they land before the program grows.
  for (let i = 0; i < count; i++) {
    const op = genome[i * 3] % 16;
    if (op !== OP.JMP && op !== OP.JZ && op !== OP.JGT) continue;
    const offset = (genome[i * 3 + 2] << 24) >> 24;
    steady[i * 3 + 2] = ((((i + offset) % count) + count) % count) - i;
  }
  return Uint8Array.from([...steady, OP.JMP, 0, filler.length / 3 + 1, ...filler]);
}
