import { withoutMutation } from '../src/sim/config.ts';
import type { SimConfig } from '../src/sim/config.ts';
import type { Genome } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';

const SIZE = 16;
const START = SIZE * 8 + 8;
const WARM_UP = 40;
const WATCHED = 10;
const FOOD = 20;

/** Turns a lone organism takes to leave its cell after losing some energy at once, up to a limit; null if it does not live that long. */
function turnsToLeave(config: SimConfig, genome: Genome, seed: number, loss: number): number | null {
  const world = new World({ ...withoutMutation(config), width: SIZE, height: SIZE, packetsPerTick: 0 }, seed, []);
  world.food.fill(FOOD);
  const organism = world.place(genome, START, config.founderEnergy, 0);
  for (let i = 0; i < WARM_UP && organism.alive; i++) world.act(organism);
  // Too weak to survive the bite: it says nothing about its reaction.
  if (!organism.alive || organism.energy <= 60) return null;
  const { cell } = organism;
  organism.energy -= loss;
  for (let turn = 1; turn <= WATCHED; turn++) {
    world.act(organism);
    if (!organism.alive) return null;
    if (organism.cell !== cell) return turn;
  }
  return WATCHED;
}

export interface Reaction {
  /** Turns that a bite saves before leaving the cell, against the same situation without it. */
  saved: number;
  /** Turns it takes to leave without a bite; saved can never exceed this minus one. */
  calm: number;
}

/** Mean reaction of a genome over the seeds where it can be measured, or null if there are none. */
export function reaction(config: SimConfig, genome: Genome, seeds: readonly number[]): Reaction | null {
  const trials = seeds.flatMap((seed) => {
    const bitten = turnsToLeave(config, genome, seed, config.bite);
    const calm = turnsToLeave(config, genome, seed, 0);
    return bitten === null || calm === null ? [] : [{ saved: calm - bitten, calm }];
  });
  if (trials.length === 0) return null;
  const mean = (key: keyof Reaction) => trials.reduce((sum, t) => sum + t[key], 0) / trials.length;
  return { saved: mean('saved'), calm: mean('calm') };
}
