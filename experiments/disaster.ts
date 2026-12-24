import type { World } from '../src/sim/world.ts';

/** Empties half of the world: a vertical band that starts at a random column and goes round the edge. How many died. */
export function clearHalf(world: World): number {
  const { width } = world.config;
  const start = world.rng.below(width);
  return world.clear((cell) => (cell % width - start + width) % width < width / 2);
}

/** Kills each organism with probability one half, wherever it is: as many deaths as clearHalf, without an empty region. */
export function thinHalf(world: World): number {
  const { rng } = world;
  return world.clear(() => rng.chance(0.5));
}
