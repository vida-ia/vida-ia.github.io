import { ANCESTOR } from '../src/sim/ancestor.ts';
import type { SimConfig } from '../src/sim/config.ts';
import type { Genome } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';

const FOOD_PER_CELL = 10;

/** World with food spread before the ancestors arrive, so that colonisation does not fail. The founders can differ. */
export function stockedWorld(
  config: SimConfig, seed: number, genome: Genome | ((founder: number) => Genome) = ANCESTOR,
): World {
  const world = new World(config, seed, []);
  while (world.totals.injected < FOOD_PER_CELL * world.food.length) world.dropPackets();
  scatter(world, config, typeof genome === 'function' ? genome : () => genome);
  return world;
}

/** Puts the founders of the configuration on free cells chosen at random. */
export function scatter(world: World, config: SimConfig, genome: (founder: number) => Genome): void {
  for (let founder = 0; founder < config.founders;) {
    const cell = world.rng.below(world.food.length);
    if (world.organismAt(cell)) continue;
    world.place(genome(founder), cell, config.founderEnergy, founder++);
  }
}
