import { pickGenomes } from '../src/sim/compete.js';
import { withoutMutation } from '../src/sim/config.js';
                                                      
                                                   
import { Rng } from '../src/sim/rng.js';
import { stockedWorld } from './stocked.js';

/** Same energy in both places: many small packets or a tenth of them, ten times bigger. Worlds of 64 x 128. */
export function places(baseline           )                                           {
  const half = { ...baseline, width: 64, founders: 50, cellCap: 1_000 };
  return {
    crumbs: { ...half, packetsPerTick: 200, packetEnergy: 10 },
    feasts: { ...half, packetsPerTick: 20, packetEnergy: 100 },
  };
}

/** Both places side by side in a world of 128 x 128, or crumbs on both sides as a control. */
export function sideBySide(baseline           , east                     )            {
  const { crumbs, feasts } = places(baseline);
  const rain = ({ packetsPerTick, packetEnergy }           ) => ({ packetsPerTick, packetEnergy });
  return { ...baseline, cellCap: crumbs.cellCap, zones: [rain(crumbs), rain(east === 'feasts' ? feasts : crumbs)] };
}

                             
                                                                        
                 
                 
 

/** Two groups compete, half and half and without mutation, in each place. Null if everybody dies in one of them. */
export function transplant(
  baseline           , seed        , a                   , b                   , ticks        ,
)                    {
  const { crumbs, feasts } = places(baseline);
  const share = (config           )                => {
    const rng = new Rng(seed);
    const half = config.founders;
    const groups = [pickGenomes(a, half, rng), pickGenomes(b, half, rng)];
    const world = stockedWorld(
      { ...withoutMutation(config), founders: half * 2 }, seed, (founder) => groups[founder % 2][founder >> 1],
    );
    for (let i = 0; i < ticks; i++) world.step();
    const living = world.organisms();
    return living.length === 0 ? null : living.filter((o) => o.founder % 2 === 0).length / living.length;
  };
  const [first, second] = [share(crumbs), share(feasts)];
  return first === null || second === null ? null : { crumbs: first, feasts: second };
}

/** How much better group a does, relative to b, among crumbs than among feasts. */
export function localAdvantage({ crumbs, feasts }            )         {
  return crumbs - feasts;
}
