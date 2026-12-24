import { pickGenomes } from '../src/sim/compete.ts';
import { withoutMutation } from '../src/sim/config.ts';
import type { SimConfig } from '../src/sim/config.ts';
import type { Genome } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';

/** Founder tag of invaders; real founders are never negative. */
export const INVADER = -1;

/** Turns a random share of the living (at least one) into invaders, keeping their energy and place. */
export function convert(world: World, pool: readonly Genome[], share: number): void {
  const candidates = world.organisms().slice();
  const count = Math.max(1, Math.round(candidates.length * share));
  for (const genome of pickGenomes(pool, count, world.rng)) {
    const [organism] = candidates.splice(world.rng.below(candidates.length), 1);
    organism.genome = genome;
    organism.registers.fill(0);
    organism.pc = 0;
    organism.founder = INVADER;
  }
}

/** Final population share of invaders introduced at 5 % into a settled population, without mutation. */
export function invade(
  config: SimConfig, seed: number, residents: readonly Genome[], invaders: readonly Genome[],
  { settle, ticks }: { settle: number; ticks: number } = { settle: 2_000, ticks: 10_000 },
): number {
  const world = new World(withoutMutation(config), seed, []);
  const cells = new Set<number>();
  while (cells.size < config.founders) cells.add(world.rng.below(world.food.length));
  const picked = pickGenomes(residents, config.founders, world.rng);
  [...cells].forEach((cell, i) => world.place(picked[i], cell, config.founderEnergy, i));
  for (let i = 0; i < settle; i++) world.step();
  if (world.organisms().length === 0) throw new Error(`residents died before the invasion, seed ${seed}`);
  convert(world, invaders, 0.05);
  for (let i = 0; i < ticks; i++) world.step();
  const survivors = world.organisms();
  if (survivors.length === 0) throw new Error(`everyone died, seed ${seed}`);
  return survivors.filter((organism) => organism.founder === INVADER).length / survivors.length;
}
