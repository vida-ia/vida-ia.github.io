import { pickGenomes } from '../src/sim/compete.ts';
import { withoutMutation } from '../src/sim/config.ts';
import type { SimConfig } from '../src/sim/config.ts';
import type { Genome } from '../src/sim/genome.ts';
import { Rng } from '../src/sim/rng.ts';
import { World } from '../src/sim/world.ts';
import { scatter, stockedWorld } from './stocked.ts';

/** Two populations compete, half and half and without mutation. Share of the survivors that descend from a; null if nobody lives. */
export function contest(config: SimConfig, seed: number, a: readonly Genome[], b: readonly Genome[], ticks: number): number | null {
  const rng = new Rng(seed);
  const half = Math.floor(config.founders / 2);
  const groups = [pickGenomes(a, half, rng), pickGenomes(b, half, rng)];
  const world = stockedWorld(
    { ...withoutMutation(config), founders: half * 2 }, seed, (founder) => groups[founder % 2][founder >> 1],
  );
  for (let i = 0; i < ticks && world.organisms().length > 0; i++) world.step();
  const living = world.organisms();
  return living.length === 0 ? null : living.filter((o) => o.founder % 2 === 0).length / living.length;
}

/**
 * The same question in a world as full as those where they evolved: many of each group from the start, no food on the
 * ground but what falls, and the mutation of the configuration.
 */
export function crowdedContest(
  config: SimConfig, seed: number, a: readonly Genome[], b: readonly Genome[], { each, ticks }: { each: number; ticks: number },
): number | null {
  const world = new World(config, seed, []);
  const groups = [pickGenomes(a, each, world.rng), pickGenomes(b, each, world.rng)];
  for (let i = 0; i < each * 2;) {
    const cell = world.rng.below(world.food.length);
    if (!world.organismAt(cell)) world.place(groups[i % 2][i >> 1], cell, config.founderEnergy, i++ % 2);
  }
  for (let i = 0; i < ticks && world.organisms().length > 0; i++) world.step();
  const living = world.organisms();
  return living.length === 0 ? null : living.filter((o) => o.founder === 0).length / living.length;
}

/**
 * A contest without mutation whose start is chosen piece by piece: how many of each group and whether food was spread
 * before them. Share of a at each tick of `at`, in ascending order; null once nobody lives.
 */
export function watchedContest(
  config: SimConfig, seed: number, a: readonly Genome[], b: readonly Genome[],
  { each, stocked, at }: { each: number; stocked: boolean; at: readonly number[] },
): (number | null)[] {
  const rng = new Rng(seed);
  const groups = [pickGenomes(a, each, rng), pickGenomes(b, each, rng)];
  const fixed = { ...withoutMutation(config), founders: each * 2 };
  const genome = (founder: number) => groups[founder % 2][founder >> 1];
  const world = stocked ? stockedWorld(fixed, seed, genome) : new World(fixed, seed, []);
  if (!stocked) scatter(world, fixed, genome);
  return at.map((tick) => {
    while (world.tick < tick && world.organisms().length > 0) world.step();
    const living = world.organisms();
    return living.length === 0 ? null : living.filter((o) => o.founder % 2 === 0).length / living.length;
  });
}

/** How many live after some ticks when a few of one population arrive alone in an empty world with food, without mutation. */
export function growthAlone(
  config: SimConfig, seed: number, genomes: readonly Genome[], { founders, ticks }: { founders: number; ticks: number },
): number {
  const settlers = pickGenomes(genomes, founders, new Rng(seed));
  const world = stockedWorld({ ...withoutMutation(config), founders }, seed, (founder) => settlers[founder]);
  for (let i = 0; i < ticks && world.organisms().length > 0; i++) world.step();
  return world.organisms().length;
}
