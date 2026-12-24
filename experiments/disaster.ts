import type { World } from '../src/sim/world.ts';

/** Empties half of the world: a vertical band that starts at a random column and goes round the edge. How many died. */
export function clearHalf(world: World): number {
  const { width } = world.config;
  const start = world.rng.below(width);
  return world.clear((cell) => (cell % width - start + width) % width < width / 2);
}
