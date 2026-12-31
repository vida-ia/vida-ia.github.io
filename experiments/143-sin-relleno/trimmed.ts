import { OP } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { reachable } from '../115-donde-no-miran/core.ts';

/** The program without what can never run, with its jumps told where to land now, so that it does exactly the same. */
export function trimmed(genome: Genome): Genome {
  const count = genome.length / 3;
  const live = [...reachable(genome)].sort((a, b) => a - b);
  const now = new Map(live.map((at, i) => [at, i]));
  const less = new Uint8Array(live.length * 3);
  for (const [i, at] of live.entries()) {
    less.set(genome.subarray(at * 3, at * 3 + 3), i * 3);
    const op = genome[at * 3] % 16;
    if (op !== OP.JMP && op !== OP.JZ && op !== OP.JGT) continue;
    const landing = (((at + ((genome[at * 3 + 2] << 24) >> 24)) % count) + count) % count;
    // Programs go round and have 256 instructions at most, so a jump always reaches one way or the other.
    const straight = now.get(landing)! - i;
    less[i * 3 + 2] = straight > 127 ? straight - live.length : straight < -128 ? straight + live.length : straight;
  }
  return less;
}
