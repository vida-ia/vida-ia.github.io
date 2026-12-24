import { ANCESTOR } from '../src/sim/ancestor.js';
                                                      
                                                   
import { World } from '../src/sim/world.js';

const FOOD_PER_CELL = 10;

/** World with food spread before the ancestors arrive, so that colonisation does not fail. The founders can differ. */
export function stockedWorld(
  config           , seed        , genome                                         = ANCESTOR,
)        {
  const world = new World(config, seed, []);
  while (world.totals.injected < FOOD_PER_CELL * world.food.length) world.dropPackets();
  scatter(world, config, typeof genome === 'function' ? genome : () => genome);
  return world;
}

/** Puts the founders of the configuration on free cells chosen at random. */
export function scatter(world       , config           , genome                             )       {
  for (let founder = 0; founder < config.founders;) {
    const cell = world.rng.below(world.food.length);
    if (world.organismAt(cell)) continue;
    world.place(genome(founder), cell, config.founderEnergy, founder++);
  }
}
