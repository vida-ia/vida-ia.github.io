import { OP } from '../src/sim/genome.js';
                                                   

/** Copy of the genome with every ATTACK turned into NOP. */
export function disarm(genome        )         {
  return genome.map((byte, i) => (i % 3 === 0 && byte % 16 === OP.ATTACK ? OP.NOP : byte));
}
