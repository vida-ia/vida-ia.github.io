import type { SimConfig } from '../../src/sim/config.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { World } from '../../src/sim/world.ts';
import { scatter } from '../stocked.ts';

const TICKS = 100;
/** Copies of the program in a world of 256 cells, and food per cell when they arrive: alone, loose and packed; rich and poor. */
const SCENES = [
  { copies: 1, energy: 1_000, food: 8 },
  { copies: 1, energy: 10_000, food: 8 },
  { copies: 60, energy: 1_000, food: 8 },
  { copies: 60, energy: 300, food: 2 },
  { copies: 180, energy: 1_000, food: 2 },
];

/** Whether anyone is born among exact copies of a program, alone or in company. The answer never changes for a program. */
export function canBreed(genome: Genome, config: SimConfig, tries = 2): boolean {
  for (let seed = 0; seed < tries; seed++) {
    for (const { copies, energy, food } of SCENES) {
      const small: SimConfig = {
        ...withoutMutation(config), width: 16, height: 16, packetsPerTick: 6, mixRate: 0, founders: copies, founderEnergy: energy,
      };
      const world = new World(small, seed, []);
      while (world.totals.injected < food * world.food.length) world.dropPackets();
      scatter(world, small, () => genome);
      while (world.tick < TICKS && world.organisms().length > 0) {
        world.step();
        if (world.totals.births > 0) return true;
      }
    }
  }
  return false;
}
