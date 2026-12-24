import { toHex } from './genome.ts';
import type { World } from './world.ts';

/** Snapshot of the world. Energy flows, births and deaths are cumulative. */
export interface Sample {
  tick: number;
  population: number;
  births: number;
  starved: number;
  killed: number;
  foodEnergy: number;
  organismEnergy: number;
  injected: number;
  dissipated: number;
  eaten: number;
  stolen: number;
  meanGenomeLength: number;
  distinctGenomes: number;
  shannon: number;
  maxGeneration: number;
  founderCounts: Record<string, number>;
}

export function sample(world: World): Sample {
  const { births, starved, killed, injected, dissipated, eaten, stolen } = world.totals;
  const organisms = world.organisms();
  const population = organisms.length;
  const genomes = new Map<string, number>();
  const founderCounts: Record<string, number> = {};
  let organismEnergy = 0;
  let instructions = 0;
  let maxGeneration = 0;
  for (const { genome, energy, generation, founder } of organisms) {
    const key = toHex(genome);
    genomes.set(key, (genomes.get(key) ?? 0) + 1);
    founderCounts[founder] = (founderCounts[founder] ?? 0) + 1;
    organismEnergy += energy;
    instructions += genome.length / 3;
    maxGeneration = Math.max(maxGeneration, generation);
  }
  let shannon = 0;
  for (const count of genomes.values()) {
    const share = count / population;
    shannon += share * Math.log(1 / share);
  }
  return {
    tick: world.tick,
    population, births, starved, killed,
    foodEnergy: world.food.reduce((sum, n) => sum + n, 0),
    organismEnergy, injected, dissipated, eaten, stolen,
    meanGenomeLength: population === 0 ? 0 : instructions / population,
    distinctGenomes: genomes.size,
    shannon, maxGeneration, founderCounts,
  };
}
