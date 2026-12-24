import { MAX_INSTRUCTIONS, OP, assemble } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';

const JUMPS = new Set<number>([OP.JMP, OP.JZ, OP.JGT]);
const USES_A = new Set<number>([
  OP.SET, OP.MOV, OP.ADD, OP.SUB, OP.JZ, OP.JGT, OP.RAND, OP.ENERGY, OP.SENSE_FOOD, OP.SENSE_ORG,
  OP.MOVE, OP.ATTACK, OP.REPRODUCE,
]);
const USES_B = new Set<number>([OP.MOV, OP.ADD, OP.SUB, OP.SENSE_FOOD, OP.SENSE_ORG]);

/** Instructions that some path from the start can reach, whatever the registers hold. */
function reachable(genome: Genome): Set<number> {
  const count = genome.length / 3;
  const seen = new Set<number>();
  const pending = [0];
  while (pending.length > 0) {
    const i = pending.pop()!;
    if (seen.has(i)) continue;
    seen.add(i);
    const op = genome[i * 3] % 16;
    if (JUMPS.has(op)) pending.push((((i + ((genome[i * 3 + 2] << 24) >> 24)) % count) + count) % count);
    if (op !== OP.JMP) pending.push((i + 1) % count);
  }
  return seen;
}

/** Registers that no instruction names, leaving out the code that can never run. */
export function freeRegisters(genome: Genome): number[] {
  const used = new Set<number>();
  for (const instruction of reachable(genome)) {
    const i = instruction * 3;
    const op = genome[i] % 16;
    if (USES_A.has(op)) used.add(genome[i + 1] % 8);
    if (USES_B.has(op)) used.add(genome[i + 2] % 8);
  }
  return [0, 1, 2, 3, 4, 5, 6, 7].filter((r) => !used.has(r));
}

/**
 * Inserts a block and adjusts every jump, so that the rest of the program keeps its flow.
 * Jumps to the instruction at that place land on the block first. Null if an adjusted jump does not fit in a byte.
 */
export function insertBlock(genome: Genome, at: number, block: Genome): Genome | null {
  const count = genome.length / 3;
  const size = block.length / 3;
  if (count + size > MAX_INSTRUCTIONS) return null;
  const out = Uint8Array.of(...genome.subarray(0, at * 3), ...block, ...genome.subarray(at * 3));
  for (let i = 0; i < count; i++) {
    if (!JUMPS.has(genome[i * 3] % 16)) continue;
    const target = (((i + ((genome[i * 3 + 2] << 24) >> 24)) % count) + count) % count;
    const from = i < at ? i : i + size;
    const offset = (target <= at ? target : target + size) - from;
    if (offset < -128 || offset > 127) return null;
    out[from * 3 + 2] = offset & 255;
  }
  return out;
}

export interface Implanted {
  skittish: Genome;
  frozen: Genome;
}

const SIZE = 13;

/**
 * The genome with a reflex at a given place: if since the last pass its energy has dropped by 21 to 45, as after
 * a bite of 30, it makes an extra move. Giving birth takes more and does not trigger it.
 * "skittish" goes to a random cell and "frozen" pays for staying; they differ in one byte.
 * Null if the genome has no two free registers.
 */
export function implant(genome: Genome, at: number): Implanted | null {
  const [last, spare] = freeRegisters(genome);
  if (spare === undefined) return null;
  const block = (cells: number) => assemble([
    [OP.ENERGY, spare], [OP.SUB, last, spare], [OP.SET, spare, 20], [OP.SUB, last, spare],
    [OP.JGT, last, 3],
    [OP.ENERGY, last], [OP.JMP, 0, SIZE - 6],
    [OP.SET, spare, 25], [OP.SUB, last, spare], [OP.JGT, last, -4],
    [OP.RAND, last, cells], [OP.MOVE, last], [OP.ENERGY, last],
  ]);
  const skittish = insertBlock(genome, at, block(5));
  const frozen = insertBlock(genome, at, block(1));
  return skittish && frozen && { skittish, frozen };
}
