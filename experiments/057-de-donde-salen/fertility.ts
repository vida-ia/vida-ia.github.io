import type { SimConfig } from '../../src/sim/config.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { World } from '../../src/sim/world.ts';

const TICKS = 60;
const ENERGIES = [300, 1_000, 10_000];
const FOOD = 2_000;

/** Whether a program, alone in a small world with food, has a child in any of a few tries. The answer never changes for a program. */
export function canBreed(genome: Genome, config: SimConfig, tries = 3): boolean {
  const small: SimConfig = { ...withoutMutation(config), width: 16, height: 16, packetsPerTick: 6, mixRate: 0 };
  for (let seed = 0; seed < tries; seed++) {
    for (const energy of ENERGIES) {
      const world = new World(small, seed, []);
      while (world.totals.injected < FOOD) world.dropPackets();
      world.place(genome, 136, energy, 0);
      for (let i = 0; i < TICKS && world.organisms().length > 0; i++) {
        world.step();
        if (world.totals.births > 0) return true;
      }
    }
  }
  return false;
}
