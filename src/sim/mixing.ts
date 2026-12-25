import type { Genome } from './genome.ts';
import type { Rng } from './rng.ts';

/** A copy of the parent with one block of instructions taken from the same place of the partner; it keeps the parent's length. */
export function mix(parent: Genome, partner: Genome, rng: Rng): Genome {
  const shared = Math.min(parent.length, partner.length) / 3;
  const start = rng.below(shared);
  const size = 1 + rng.below(shared - start);
  const child: Genome = parent.slice();
  child.set(partner.subarray(start * 3, (start + size) * 3), start * 3);
  return child;
}
