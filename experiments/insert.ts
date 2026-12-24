import type { Genome } from '../src/sim/genome.ts';
import type { Rng } from '../src/sim/rng.ts';

/** Copy of the genome with one extra instruction at a random place, using a random register. */
export function withRandomInsertion(genome: Genome, op: number, rng: Rng): Genome {
  const at = rng.below(genome.length / 3 + 1) * 3;
  return Uint8Array.of(...genome.subarray(0, at), op, rng.below(8), 0, ...genome.subarray(at));
}
