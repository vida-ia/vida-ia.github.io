import { withoutMutation } from './config.js';
                                             
                                          
                                    
import { World } from './world.js';

                                    
                                          
            
            
                                                                       
                
 

/** Samples without repetition, or with repetition when the pool is too small. */
export function pickGenomes(pool                   , count        , rng     )           {
  if (pool.length === 0) throw new Error('cannot pick genomes from an empty pool');
  if (pool.length < count) return Array.from({ length: count }, () => pool[rng.below(pool.length)]);
  const rest = pool.slice();
  return Array.from({ length: count }, () => rest.splice(rng.below(rest.length), 1)[0]);
}

export function compete(
  config           , seed        , a                   , b                   , ticks        ,
)                    {
  const world = new World(withoutMutation(config), seed, [...a, ...b]);
  while (world.tick < ticks && world.organisms().length > 0) world.step();
  const survivors = world.organisms();
  const fromA = survivors.filter((organism) => organism.founder < a.length).length;
  return { a: fromA, b: survivors.length - fromA, ticks: world.tick };
}
