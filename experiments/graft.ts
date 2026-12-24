import { MAX_INSTRUCTIONS, OP, assemble } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import type { Rng } from '../src/sim/rng.ts';

export type Graft = 'inert' | 'blind' | 'guided';

/** Operand positions that name a register, by operation. */
const USES_A = new Set<number>([
  OP.SET, OP.MOV, OP.ADD, OP.SUB, OP.JZ, OP.JGT, OP.RAND, OP.ENERGY, OP.SENSE_FOOD, OP.SENSE_ORG,
  OP.MOVE, OP.ATTACK, OP.REPRODUCE,
]);
const USES_B = new Set<number>([OP.MOV, OP.ADD, OP.SUB, OP.SENSE_FOOD, OP.SENSE_ORG]);

/** Two registers in random order, taken from the unused ones while there are any. */
function pickRegisters(genome: Genome, rng: Rng): [number, number] {
  const used = new Set<number>();
  for (let i = 0; i < genome.length; i += 3) {
    const op = genome[i] % 16;
    if (USES_A.has(op)) used.add(genome[i + 1] % 8);
    if (USES_B.has(op)) used.add(genome[i + 2] % 8);
  }
  const all = [0, 1, 2, 3, 4, 5, 6, 7];
  const free = all.filter((r) => !used.has(r));
  const busy = all.filter((r) => used.has(r));
  const take = () => {
    const from = free.length > 0 ? free : busy;
    return from.splice(rng.below(from.length), 1)[0];
  };
  return [take(), take()];
}

/**
 * Copy of the genome with four extra instructions at a random place. All kinds pick a random direction:
 * "guided" attacks when it sees somebody there, "blind" always attacks and "inert" looks but never attacks.
 */
export function graft(genome: Genome, kind: Graft, rng: Rng): Genome {
  if (genome.length / 3 + 4 > MAX_INSTRUCTIONS) throw new Error('genome too long for a graft');
  const [dir, seen] = pickRegisters(genome, rng);
  const at = rng.below(genome.length / 3 + 1) * 3;
  const block = assemble([
    [OP.RAND, dir, 5],
    ...(kind === 'blind' ? [[OP.NOP], [OP.NOP]] as const : [[OP.SENSE_ORG, seen, dir], [OP.JZ, seen, 2]] as const),
    kind === 'inert' ? [OP.NOP] : [OP.ATTACK, dir],
  ]);
  return Uint8Array.of(...genome.subarray(0, at), ...block, ...genome.subarray(at));
}
