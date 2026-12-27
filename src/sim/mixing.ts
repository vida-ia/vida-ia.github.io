import type { Genome } from './genome.ts';
import type { Rng } from './rng.ts';

/** Share of instructions that are the same, byte by byte, in the same place of both; what only the longer one has counts as different. */
export function likeness(a: Genome, b: Genome): number {
  const shared = Math.min(a.length, b.length);
  let same = 0;
  for (let i = 0; i < shared; i += 3) if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) same++;
  return (same * 3) / Math.max(a.length, b.length);
}

/** A copy of the parent with one block of instructions taken from the same place of the partner; it keeps the parent's length. */
export function mix(parent: Genome, partner: Genome, rng: Rng): Genome {
  const shared = Math.min(parent.length, partner.length) / 3;
  const start = rng.below(shared);
  const size = 1 + rng.below(shared - start);
  const child: Genome = parent.slice();
  child.set(partner.subarray(start * 3, (start + size) * 3), start * 3);
  return child;
}
