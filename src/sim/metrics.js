import { toHex } from './genome.js';
                                        

/** Snapshot of the world. Energy flows, births and deaths are cumulative. */
                         
               
                     
                 
                  
                 
                     
                         
                   
                     
                
                 
                           
                          
                  
                        
                                        
 

export function sample(world       )         {
  const { births, starved, killed, injected, dissipated, eaten, stolen } = world.totals;
  const organisms = world.organisms();
  const population = organisms.length;
  const genomes = new Map                ();
  const founderCounts                         = {};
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
