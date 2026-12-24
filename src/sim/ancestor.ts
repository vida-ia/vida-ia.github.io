import { OP, assemble } from './genome.ts';
import type { Genome } from './genome.ts';

/** Hand-written founder: eats, wanders at random and reproduces above an energy threshold. */
export const ANCESTOR: Genome = assemble([
  [OP.ENERGY, 0],
  [OP.SET, 1, 120],
  [OP.SUB, 0, 1],
  [OP.JGT, 0, 5],
  [OP.EAT],
  [OP.RAND, 2, 5],
  [OP.MOVE, 2],
  [OP.JMP, 0, -7],
  [OP.RAND, 2, 5],
  [OP.REPRODUCE, 2],
  [OP.JMP, 0, -6],
]);
