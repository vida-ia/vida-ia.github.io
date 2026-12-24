import type { OrganismRecord } from '../src/io/files.ts';
import type { SimConfig } from '../src/sim/config.ts';
import { fromHex } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import { World } from '../src/sim/world.ts';

export const ORIGINAL = 0;
export const ALTERED = 1;

/** World with a dumped population back in its cells; dumps hold no food, so the ground starts empty. */
export function restore(config: SimConfig, seed: number, records: readonly OrganismRecord[]): World {
  const world = new World(config, seed, []);
  for (const { genome, cell, energy, founder } of records) world.place(fromHex(genome), cell, energy, founder);
  return world;
}

/** Alters a random half of the living, tags both halves and restarts every program. */
export function split(world: World, alter: (genome: Genome) => Genome): void {
  const rest = world.organisms().slice();
  const count = Math.floor(rest.length / 2);
  for (const organism of rest) {
    organism.founder = ORIGINAL;
    organism.registers.fill(0);
    organism.pc = 0;
  }
  for (let i = 0; i < count; i++) {
    const [organism] = rest.splice(world.rng.below(rest.length), 1);
    organism.genome = alter(organism.genome);
    organism.founder = ALTERED;
  }
}

/** Final population share of the unaltered half, in the original population and with the config's mutation. */
export function duel(
  config: SimConfig, seed: number, records: readonly OrganismRecord[], alter: (genome: Genome) => Genome,
  { settle, ticks }: { settle: number; ticks: number },
): number {
  const world = restore(config, seed, records);
  for (let i = 0; i < settle; i++) world.step();
  split(world, alter);
  for (let i = 0; i < ticks; i++) world.step();
  const survivors = world.organisms();
  if (survivors.length === 0) throw new Error(`everyone died, seed ${seed}`);
  return survivors.filter((organism) => organism.founder === ORIGINAL).length / survivors.length;
}
