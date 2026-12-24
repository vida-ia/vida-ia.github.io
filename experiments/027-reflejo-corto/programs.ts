import { OP, assemble } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { FOUNDERS } from '../founders.ts';

const { armed } = FOUNDERS;

/** The armed founder with instructions at its end that are never executed. */
function padded(extra: number): Genome {
  const genome = new Uint8Array(armed.length + extra * 3);
  genome.set(armed);
  return genome;
}

/**
 * The armed founder with a reflex of five instructions: it remembers its energy after eating (r5) and, if
 * it has dropped by more than 20 (r6) by the next loop, goes straight to its usual random move.
 */
const short = assemble([
  [OP.SET, 6, 20],
  [OP.ENERGY, 0],
  [OP.SUB, 5, 0], [OP.SUB, 5, 6], [OP.JGT, 5, 10],
  [OP.SET, 1, 120],
  [OP.SUB, 0, 1],
  [OP.JGT, 0, 10],
  [OP.EAT],
  [OP.ENERGY, 5],
  [OP.RAND, 3, 5], [OP.SENSE_ORG, 4, 3], [OP.JZ, 4, 2], [OP.ATTACK, 3],
  [OP.RAND, 2, 5],
  [OP.MOVE, 2],
  [OP.JMP, 0, -15],
  [OP.RAND, 2, 5],
  [OP.REPRODUCE, 2],
  [OP.JMP, 0, -11],
]);

export const PROGRAMS = { armed, pad1: padded(1), pad2: padded(2), pad5: padded(5), short };
export type Program = keyof typeof PROGRAMS;

export const CONTRASTS: readonly (readonly [Program, Program])[] = [
  ['short', 'armed'], ['short', 'pad5'], ['pad1', 'armed'], ['pad2', 'armed'], ['pad5', 'armed'],
];
