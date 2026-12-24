import { OP } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';

/** Copy of the genome with every ATTACK turned into NOP. */
export function disarm(genome: Genome): Genome {
  return genome.map((byte, i) => (i % 3 === 0 && byte % 16 === OP.ATTACK ? OP.NOP : byte));
}
