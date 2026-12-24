import { OP } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { FOUNDERS, REFLEX } from '../founders.ts';

/** The reflex with its memory left stale after a birth, so that it also steps aside then. */
function brisk(): Genome {
  const genome = REFLEX.skittish.slice();
  // The last ENERGY refreshes the memory after REPRODUCE.
  genome[24 * 3] = OP.NOP;
  return genome;
}

/** The armed founder never reaches its end, so what is added there only makes it longer. */
function padded(): Genome {
  const genome = new Uint8Array(REFLEX.skittish.length);
  genome.set(FOUNDERS.armed);
  return genome;
}

export const PROGRAMS = { armed: FOUNDERS.armed, padded: padded(), skittish: REFLEX.skittish, brisk: brisk() };
export type Program = keyof typeof PROGRAMS;

export const CONTRASTS: readonly (readonly [Program, Program])[] = [
  ['skittish', 'armed'], ['padded', 'armed'], ['skittish', 'padded'], ['brisk', 'padded'], ['brisk', 'armed'], ['padded', 'padded'],
];
