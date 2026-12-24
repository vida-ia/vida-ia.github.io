import { releaseThieves, residentWorld } from '../../experiments/challenge.js';
import { disarm } from '../../experiments/disarm.js';
import { FOUNDERS, REFLEX } from '../../experiments/founders.js';
import { INVADER } from '../../experiments/invade.js';
import { stockedWorld } from '../../experiments/stocked.js';
import { sideBySide } from '../../experiments/transplant.js';
import { ANCESTOR } from '../sim/ancestor.js';
                                                  
                                                       
                                               
import { ARRIVAL } from './scenes.js';
                                           
import { NEWBORN, PEACEFUL, THIEF, Tracker, classify } from './tracker.js';

const WINDOW = 1_000;

                           
             
               
                          
                 
                                              
               
               
                 
                     
                
                 
                     
                        
             
 

/** Everything the page draws. The arrays about organisms share their order. */
                           
               
                   
                                                                   
                
                 
                                                                                   
                
                                                                 
                    
                                                                                     
                  
                                                                         
                   
                   
                     
                         
                    
                                                               
                       
                            
 

const share = (eaten        , stolen        ) => (stolen === 0 ? 0 : stolen / (eaten + stolen));

/** A world of the experiments together with what the viewer needs to know about it. */
export class Session {
           world       ;
  #tracker = new Tracker();
  #history           = [];
  #marks = [{ eaten: 0, stolen: 0 }];
  #selected                  = null;

  /** Thieves that arrive at a known tick; then everybody is drawn by origin instead of by conduct. */
           #released                          ;

  constructor(world       , released                           = null) {
    this.world = world;
    this.#released = released;
    world.observer = this.#tracker;
  }

  get extinct()          {
    return this.world.organisms().length === 0;
  }

  step()       {
    const { world } = this;
    this.#tracker.flashes = [];
    if (this.#released && world.tick === ARRIVAL) releaseThieves(world, this.#released);
    world.step();
    if (this.#selected?.alive) this.#follow();
    if (world.tick % WINDOW === 0) {
      const { eaten, stolen } = world.totals;
      const last = this.#marks.at(-1) ;
      this.#history.push(share(eaten - last.eaten, stolen - last.stolen));
      this.#marks = [last, { eaten, stolen }];
      this.#tracker.forget(world.organisms());
    }
  }

  select(id               )       {
    const organism = id === null ? undefined : this.world.organisms().find((o) => o.id === id);
    this.#selected = organism ? this.#describe(organism) : null;
    this.#organism = organism ?? null;
  }

  snapshot()           {
    const { world } = this;
    const living = world.organisms();
    const { eaten, stolen } = world.totals;
    return {
      tick: world.tick, extinct: this.extinct, eaten, stolen,
      theft: share(eaten - this.#marks[0].eaten, stolen - this.#marks[0].stolen), history: this.#history.slice(),
      zones: (world.config.zones ?? []).map((_, zone) => living.filter((o) => world.zoneOf(o.cell) === zone).length),
      food: Uint8Array.from(world.food, (food) => Math.min(food, 255)),
      ids: Uint32Array.from(living, (o) => o.id),
      cells: Uint16Array.from(living, (o) => o.cell),
      energies: Float32Array.from(living, (o) => o.energy),
      kinds: Uint8Array.from(living, (o) => this.#kind(o)),
      flashes: Uint16Array.from(this.#tracker.flashes),
      selected: this.#selected,
    };
  }

  #organism                  = null;

  #kind(organism          )         {
    const { eaten, stolen } = this.#tracker.gains(organism.id);
    if (!this.#released) return classify(eaten, stolen);
    if (organism.founder === INVADER) return THIEF;
    return eaten + stolen === 0 ? NEWBORN : PEACEFUL;
  }

  #follow()       {
    const organism = this.#organism ;
    this.#selected = organism.alive ? this.#describe(organism) : { ...this.#selected , alive: false };
  }

  #describe(organism          )           {
    const { id, parentId, alive, cell, energy, generation, genome, registers, pc } = organism;
    return {
      id, kind: this.#kind(organism), parentId, alive, tick: this.world.tick, cell, energy, generation, ...this.#tracker.gains(id),
      genome: genome.slice(), registers: registers.slice(), pc,
    };
  }
}

const PROGRAMS                          = { ancestor: ANCESTOR, ...FOUNDERS, ...REFLEX };

export function openWorld(config           , { seed, founder }                                    )          {
  return new Session(stockedWorld(config, seed, PROGRAMS[founder]));
}

/** Crumbs in the west and feasts in the east, as in experiment 035. */
export function openZones(config           , seed        )          {
  return new Session(stockedWorld(sideBySide(config, 'feasts'), seed));
}

/** The first of the six trials that experiment 016 ran with every population. */
export function openChallenge(config           , population                   , thieves                   )          {
  const residents = population.map(disarm);
  return new Session(residentWorld(config, 1, residents, residents), thieves);
}
