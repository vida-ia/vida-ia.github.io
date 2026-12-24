import { pickGenomes } from '../src/sim/compete.ts';
import { withoutMutation } from '../src/sim/config.ts';
import type { SimConfig } from '../src/sim/config.ts';
import type { Genome } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';
import { INVADER, convert } from './invade.ts';

export interface ChallengeResult {
  /** Living descendants of each resident group and of the thieves. */
  x: number;
  y: number;
  thieves: number;
  /** Share of the energy gained by theft since the thieves arrived. */
  stolenShare: number;
}

/** The residents cannot live on their own, so there is nobody to challenge. */
export class ResidentsDied extends Error {}

export interface ChallengeTimes {
  settle: number;
  ticks: number;
}

/** Two resident groups, half and half, in an empty world without mutation; founders tell them apart. */
export function residentWorld(config: SimConfig, seed: number, x: readonly Genome[], y: readonly Genome[]): World {
  const world = new World(withoutMutation(config), seed, []);
  const half = Math.floor(config.founders / 2);
  const residents = [...pickGenomes(x, half, world.rng), ...pickGenomes(y, half, world.rng)];
  const cells = new Set<number>();
  while (cells.size < residents.length) cells.add(world.rng.below(world.food.length));
  [...cells].forEach((cell, i) => world.place(residents[i], cell, config.founderEnergy, i));
  return world;
}

/** Turns 10 % of the living into thieves, tagged as INVADER. */
export function releaseThieves(world: World, thieves: readonly Genome[]): void {
  convert(world, thieves, 0.1);
}

/**
 * The residents settle, the thieves arrive and both live together for a while.
 * With the same seed, everything before the thieves arrive is identical whatever the thieves are.
 * An experiment can intervene after every tick from that moment on.
 */
export function challenge(
  config: SimConfig, seed: number, x: readonly Genome[], y: readonly Genome[], thieves: readonly Genome[],
  { settle, ticks }: ChallengeTimes, afterStep: (world: World) => void = () => {},
): ChallengeResult {
  const world = residentWorld(config, seed, x, y);
  const half = Math.floor(config.founders / 2);
  for (let i = 0; i < settle; i++) world.step();
  if (world.organisms().length === 0) throw new ResidentsDied(`residents died before the challenge, seed ${seed}`);
  releaseThieves(world, thieves);
  const { eaten, stolen } = world.totals;
  for (let i = 0; i < ticks; i++) {
    world.step();
    afterStep(world);
  }
  const count = (test: (founder: number) => boolean) => world.organisms().filter((o) => test(o.founder)).length;
  const gained = world.totals.stolen - stolen;
  return {
    x: count((f) => f >= 0 && f < half), y: count((f) => f >= half), thieves: count((f) => f === INVADER),
    stolenShare: gained === 0 ? 0 : gained / (world.totals.eaten - eaten + gained),
  };
}
