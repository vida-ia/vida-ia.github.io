import { OP } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';

const isReproduce = (byte: number) => byte % 16 === OP.REPRODUCE;

/** Whether no instruction of the program is to reproduce. */
export function cannotReproduce(genome: Genome): boolean {
  for (let i = 0; i < genome.length; i += 3) if (isReproduce(genome[i])) return false;
  return true;
}

/** A copy of the same length whose instructions to reproduce do nothing. */
export function sterilised(genome: Genome): Genome {
  const copy: Genome = genome.slice();
  for (let i = 0; i < copy.length; i += 3) if (isReproduce(copy[i])) copy[i] = OP.NOP;
  return copy;
}
