import { withoutMutation } from './config.ts';
import type { SimConfig } from './config.ts';
import type { Genome } from './genome.ts';
import type { Rng } from './rng.ts';
import { World } from './world.ts';

export interface CompetitionResult {
  /** Living descendants of each group. */
  a: number;
  b: number;
  /** Ticks actually run; lower than requested when everything dies. */
  ticks: number;
}

/** Samples without repetition, or with repetition when the pool is too small. */
export function pickGenomes(pool: readonly Genome[], count: number, rng: Rng): Genome[] {
  if (pool.length === 0) throw new Error('cannot pick genomes from an empty pool');
  if (pool.length < count) return Array.from({ length: count }, () => pool[rng.below(pool.length)]);
  const rest = pool.slice();
  return Array.from({ length: count }, () => rest.splice(rng.below(rest.length), 1)[0]);
}

export function compete(
  config: SimConfig, seed: number, a: readonly Genome[], b: readonly Genome[], ticks: number,
): CompetitionResult {
  const world = new World(withoutMutation(config), seed, [...a, ...b]);
  while (world.tick < ticks && world.organisms().length > 0) world.step();
  const survivors = world.organisms();
  const fromA = survivors.filter((organism) => organism.founder < a.length).length;
  return { a: fromA, b: survivors.length - fromA, ticks: world.tick };
}
