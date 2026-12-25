import type { Genome } from '../../src/sim/genome.ts';
import { mix } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';

/** How many instructions of two programs of the same length differ. */
export function changed(a: Genome, b: Genome): number {
  let count = 0;
  for (let i = 0; i < a.length; i += 3) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) count++;
  return count;
}

export interface Trio {
  /** Child of a random sterile partner, of a random fertile one, and of a fertile one that changes the mother as much; null if there is none. */
  sterile: Genome;
  fertile: Genome;
  matched: Genome | null;
  changedBySterile: number;
  changedByFertile: number;
}

/** The same mother with several partners. The draws of the block are the same for all of them. */
export function trio(mother: Genome, sterile: readonly Genome[], fertile: readonly Genome[], rng: Rng, candidates = 200): Trio {
  const block = rng.below(2 ** 30);
  const child = (partner: Genome) => mix(mother, partner, new Rng(block));
  const pick = (from: readonly Genome[]) => child(from[rng.below(from.length)]);
  const [bySterile, byFertile] = [pick(sterile), pick(fertile)];
  const goal = changed(mother, bySterile);
  let matched: Genome | null = null;
  for (let i = 0; i < candidates && !matched && goal > 0; i++) {
    const other = pick(fertile);
    if (changed(mother, other) === goal) matched = other;
  }
  return { sterile: bySterile, fertile: byFertile, matched, changedBySterile: goal, changedByFertile: changed(mother, byFertile) };
}
