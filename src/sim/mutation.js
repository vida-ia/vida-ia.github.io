                                                 
import { MAX_INSTRUCTIONS } from './genome.js';
                                          
                                    

const MAX_BLOCK = 16;

function insertAt(genome        , instruction        , block            )         {
  const at = instruction * 3;
  const out = new Uint8Array(genome.length + block.length);
  out.set(genome.subarray(0, at));
  out.set(block, at);
  out.set(genome.subarray(at), at + block.length);
  return out;
}

function without(genome        , instruction        )         {
  const at = instruction * 3;
  const out = new Uint8Array(genome.length - 3);
  out.set(genome.subarray(0, at));
  out.set(genome.subarray(at + 3), at);
  return out;
}

/** Returns a mutated copy; the parent is never modified. */
export function mutate(parent        , config               , rng     )         {
  let genome         = parent.slice();
  for (let i = 0; i < genome.length; i++) {
    if (rng.chance(config.byteMutationRate)) genome[i] += 1 + rng.below(255);
  }
  if (rng.chance(config.insertRate) && genome.length < MAX_INSTRUCTIONS * 3) {
    const position = rng.below(genome.length / 3 + 1);
    genome = insertAt(genome, position, Uint8Array.of(rng.below(256), rng.below(256), rng.below(256)));
  }
  if (rng.chance(config.deleteRate) && genome.length > 3) {
    genome = without(genome, rng.below(genome.length / 3));
  }
  if (rng.chance(config.duplicateRate)) {
    const count = genome.length / 3;
    const start = rng.below(count);
    const size = 1 + rng.below(Math.min(MAX_BLOCK, count - start));
    if (count + size <= MAX_INSTRUCTIONS) {
      genome = insertAt(genome, start + size, genome.slice(start * 3, (start + size) * 3));
    }
  }
  if (config.keepLength) {
    while (genome.length > parent.length) genome = without(genome, rng.below(genome.length / 3));
    while (genome.length < parent.length) {
      genome = insertAt(genome, rng.below(genome.length / 3 + 1), Uint8Array.of(rng.below(256), rng.below(256), rng.below(256)));
    }
  }
  return genome;
}
