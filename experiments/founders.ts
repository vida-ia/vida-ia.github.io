import { OP, assemble } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';

/** The ancestor with four extra instructions between eating and wandering, and its jumps adjusted. */
function founder(block: [op: number, a?: number, b?: number][]): Genome {
  return assemble([
    [OP.ENERGY, 0],
    [OP.SET, 1, 120],
    [OP.SUB, 0, 1],
    [OP.JGT, 0, 9],
    [OP.EAT],
    ...block,
    [OP.RAND, 2, 5],
    [OP.MOVE, 2],
    [OP.JMP, 0, -11],
    [OP.RAND, 2, 5],
    [OP.REPRODUCE, 2],
    [OP.JMP, 0, -10],
  ]);
}

/** "sighted" looks at a neighbour and does nothing; turning its NOP into ATTACK gives "armed". */
export const FOUNDERS = {
  plain: founder([[OP.RAND, 3, 5], [OP.NOP], [OP.NOP], [OP.NOP, 3]]),
  sighted: founder([[OP.RAND, 3, 5], [OP.SENSE_ORG, 4, 3], [OP.JZ, 4, 2], [OP.NOP, 3]]),
  armed: founder([[OP.RAND, 3, 5], [OP.SENSE_ORG, 4, 3], [OP.JZ, 4, 2], [OP.ATTACK, 3]]),
};

/**
 * The armed founder with a reflex: it remembers its energy (r5) and, if it has dropped by more than 20
 * since the last look, makes an extra move before anything else.
 */
function reflex(escape: number): Genome {
  return assemble([
    [OP.ENERGY, 0],
    [OP.SUB, 5, 0], [OP.SET, 6, 20], [OP.SUB, 5, 6], [OP.MOV, 7, 5], [OP.MOV, 5, 0],
    [OP.JGT, 7, 13],
    [OP.SET, 1, 120],
    [OP.SUB, 0, 1],
    [OP.JGT, 0, 13],
    [OP.EAT],
    [OP.ENERGY, 5],
    [OP.RAND, 3, 5], [OP.SENSE_ORG, 4, 3], [OP.JZ, 4, 2], [OP.ATTACK, 3],
    [OP.RAND, 2, 5],
    [OP.MOVE, 2],
    [OP.JMP, 0, -18],
    [OP.RAND, 2, 5], [OP.MOVE, escape],
    [OP.JMP, 0, -21],
    [OP.RAND, 2, 5],
    [OP.REPRODUCE, 2],
    [OP.ENERGY, 5],
    [OP.JMP, 0, -25],
  ]);
}

/**
 * Both notice bites and pay for the same extra move. "skittish" goes to a random cell; "frozen" uses r1,
 * which holds 120 and points to its own cell, so it stays. They differ in one byte.
 */
export const REFLEX = { skittish: reflex(2), frozen: reflex(1) };
