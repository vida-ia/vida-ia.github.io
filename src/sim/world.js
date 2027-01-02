import { KIN } from './config.js';
                                             
import { OP } from './genome.js';
                                          
import { runTurn } from './interpreter.js';
                                                            
import { likeness, mix, mixAligned, noise } from './mixing.js';
import { mutate } from './mutation.js';
import { Rng } from './rng.js';

                                       
             
                          
                  
                     
               
                 
                 
                                                                                                                         
                 
                                                                                                            
                
                                                                                                                  
                
 

                         
                  
                   
                     
                
                                                                    
                 
                 
                  
                 
 

/** Told about every meal, every attack that finds a victim and every mixed birth. It must not change the world. */
                           
                                             
                                                                                     
                                                                   
                                                    
 

/** How many of the latest births are remembered when partners are chosen among the breeders. */
const REMEMBERED = 1_000;

export class World {
           config           ;
           rng     ;
           food            ;
           totals         = {
    initial: 0, injected: 0, dissipated: 0, eaten: 0, stolen: 0, births: 0, starved: 0, killed: 0,
  };
  tick = 0;
  observer                  = null;
  #living             = [];
  #grid                     ;
  #nextId = 0;
  /** Parents of the latest births, once per birth; only kept when partners are chosen among them. */
  #breeders             = [];

  constructor(config           , seed        , founders                   ) {
    const cells = config.width * config.height;
    if (founders.length > cells) throw new Error('more founders than cells');
    if (config.zones && !(config.zones.length > 0 && config.width % config.zones.length === 0)) {
      throw new Error('the zones must share the width equally');
    }
    if (config.crossing !== undefined && !(config.crossing >= 0 && config.crossing <= 1)) {
      throw new Error('crossing must be between 0 and 1');
    }
    if (config.mixRate !== undefined && !(config.mixRate >= 0 && config.mixRate <= 1)) {
      throw new Error('mixRate must be between 0 and 1');
    }
    if (config.mixKeeps && !config.mixAmong) throw new Error('mixKeeps needs mixAmong');
    if (config.oddNoise && config.mixAligned) throw new Error('oddNoise needs mixing in place, without mixAligned');
    if (config.mixAmong !== undefined && !(Number.isInteger(config.mixAmong) && config.mixAmong >= 1 && (config.mixAnywhere === true || config.mixAnywhere === 'breeders'))) {
      throw new Error('mixAmong must be an integer >= 1, with partners from the whole world or among the breeders');
    }
    if (config.mixCost !== undefined && !(Number.isFinite(config.mixCost) && config.mixCost >= 0)) throw new Error('mixCost must be a number >= 0');
    if (config.mixLoss !== undefined && !(config.mixLoss >= 0 && config.mixLoss <= 1)) throw new Error('mixLoss must be between 0 and 1');
    if (config.farLoss !== undefined && !(config.farLoss >= 0 && config.farLoss <= 1)) throw new Error('farLoss must be between 0 and 1');
    if (config.amongRate !== undefined && !(config.amongRate >= 0 && config.amongRate <= 1)) throw new Error('amongRate must be between 0 and 1');
    this.config = config;
    this.rng = new Rng(seed);
    this.food = new Int32Array(cells);
    this.#grid = new Array(cells).fill(null);
    const free = Array.from({ length: cells }, (_, i) => i);
    founders.forEach((genome, founder) => {
      const pick = founder + this.rng.below(cells - founder);
      [free[founder], free[pick]] = [free[pick], free[founder]];
      this.place(genome, free[founder], config.founderEnergy, founder);
    });
  }

  organisms()                      {
    return this.#living;
  }

  organismAt(cell        )                  {
    return this.#grid[cell];
  }

  neighbour(cell        , dir        )         {
    const { width, height } = this.config;
    const x = cell % width;
    switch (dir) {
      case 1: return cell < width ? cell + width * (height - 1) : cell - width;
      case 2: return x === width - 1 ? cell - x : cell + 1;
      case 3: return cell >= width * (height - 1) ? x : cell + width;
      case 4: return x === 0 ? cell + width - 1 : cell - 1;
      default: return cell;
    }
  }

  place(genome        , cell        , energy        , founder        )           {
    if (this.#grid[cell]) throw new Error(`cell ${cell} is occupied`);
    this.totals.initial += energy;
    return this.#add(genome, cell, energy, founder, null, 0);
  }

  /** Index of the zone of a cell; without zones, everything is zone 0. */
  zoneOf(cell        )         {
    const { width, zones } = this.config;
    return zones ? Math.floor(((cell % width) * zones.length) / width) : 0;
  }

  dropPackets()       {
    const { packetsPerTick, packetEnergy, width, height, zones } = this.config;
    if (!zones) {
      for (let i = 0; i < packetsPerTick; i++) this.#drop(this.rng.below(this.food.length), packetEnergy);
      return;
    }
    const strip = width / zones.length;
    zones.forEach((zone, index) => {
      for (let i = 0; i < zone.packetsPerTick; i++) {
        const pick = this.rng.below(strip * height);
        this.#drop(Math.floor(pick / strip) * width + index * strip + (pick % strip), zone.packetEnergy);
      }
    });
  }

  #drop(cell        , energy        )       {
    const added = Math.min(energy, this.config.cellCap - this.food[cell]);
    this.food[cell] += added;
    this.totals.injected += added;
  }

  act(organism          )       {
    this.#turn(organism);
    if (!organism.alive) this.#prune();
  }

  step()       {
    this.tick++;
    this.dropPackets();
    const order = this.#living.slice();
    for (let i = order.length - 1; i > 0; i--) {
      const j = this.rng.below(i + 1);
      const other = order[j];
      order[j] = order[i];
      order[i] = other;
    }
    for (const organism of order) if (organism.alive) this.#turn(organism);
    this.#prune();
  }

  #turn(organism          )       {
    const metabolism = this.config.basalCost + Math.ceil(organism.genome.length / 3 / (this.config.upkeepStep ?? 32));
    this.#spend(organism, Math.min(metabolism, organism.energy));
    if (organism.energy > 0) {
      const action = runTurn(organism, this.#senses(organism), this.rng, this.config.instructionsPerTurn);
      if (action) this.#apply(organism, action);
    }
    if (organism.energy === 0) {
      this.totals.starved++;
      this.#kill(organism);
    }
  }

  #senses(organism          )         {
    return {
      energy: () => organism.energy,
      food: (dir) => this.food[this.neighbour(organism.cell, dir)],
      organism: (dir) => (dir === 0 ? 0 : this.#grid[this.neighbour(organism.cell, dir)]?.energy ?? 0),
    };
  }

  #apply(organism          , { op, dir }        )       {
    const cost = this.#cost(op, organism.genome);
    if (organism.energy < cost) return;
    this.#spend(organism, cost);
    if (op === OP.EAT) {
      const eaten = Math.min(this.config.maxEat, this.food[organism.cell]);
      this.food[organism.cell] -= eaten;
      organism.energy += eaten;
      this.totals.eaten += eaten;
      this.observer?.ate(organism, eaten);
      return;
    }
    if (dir === 0) return;
    const target = this.neighbour(organism.cell, dir);
    if (op === OP.MOVE) this.#move(organism, target);
    else if (op === OP.ATTACK) this.#attack(organism, this.#grid[target]);
    else this.#reproduce(organism, target);
  }

  #cost(op        , genome        )         {
    switch (op) {
      case OP.MOVE: return this.config.moveCost;
      case OP.EAT: return this.config.eatCost;
      case OP.ATTACK: return this.config.attackCost;
      default: return this.config.reproduceBaseCost + (this.config.lengthCost ?? 1) * (genome.length / 3);
    }
  }

  /** Pushes an organism to a neighbour cell if it is free; for experiments, it costs nothing. */
  displace(organism          , dir        )          {
    const { cell } = organism;
    this.#move(organism, this.neighbour(cell, dir));
    return organism.cell !== cell;
  }

  /** Kills whoever is on the chosen cells; for experiments. Their energy is lost and the food stays. How many died. */
  clear(chosen                           )         {
    const before = this.#living.length;
    for (const organism of this.#living) {
      if (!chosen(organism.cell)) continue;
      this.#spend(organism, organism.energy);
      this.#kill(organism);
    }
    this.#prune();
    return before - this.#living.length;
  }

  /** Whether the barrier lets something go from a cell to another; it only draws at the border of a zone. */
  #passes(from        , to        )          {
    const { crossing } = this.config;
    return crossing === undefined || this.zoneOf(from) === this.zoneOf(to) || this.rng.chance(crossing);
  }

  #move(organism          , target        )       {
    if (this.#grid[target] || !this.#passes(organism.cell, target)) return;
    this.#grid[organism.cell] = null;
    this.#grid[target] = organism;
    organism.cell = target;
  }

  #attack(organism          , victim                 )       {
    // In a world one cell wide, a neighbour can be the attacker itself.
    if (!victim || victim === organism) return;
    const lost = Math.min(this.config.bite, victim.energy);
    const gained = Math.floor(lost / 2);
    victim.energy -= lost;
    organism.energy += gained;
    this.totals.stolen += gained;
    this.totals.dissipated += lost - gained;
    this.observer?.attacked(organism, victim, lost, gained);
    if (victim.energy === 0) {
      this.totals.killed++;
      this.#kill(victim);
    }
  }

  #reproduce(organism          , target        )       {
    const energy = Math.floor(organism.energy / 2);
    if (energy === 0 || this.#grid[target] || !this.#passes(organism.cell, target)) return;
    const { bornAnywhere, farLoss } = this.config;
    const far = organism.afar !== undefined
      ? this.rng.chance(organism.afar / 10)
      : bornAnywhere === true || (bornAnywhere === 'even' && organism.founder % 2 === 0);
    if (far && farLoss && this.rng.chance(farLoss)) {
      this.#spend(organism, energy);
      return;
    }
    organism.energy -= energy;
    const inherited = this.#inherited(organism);
    if (this.config.mixLoss && inherited !== organism && this.rng.chance(this.config.mixLoss)) {
      this.totals.dissipated += energy;
      return;
    }
    const genome = mutate(inherited.genome, organism.founder % 2 === 1 ? (this.config.oddRates ?? this.config) : this.config, this.rng);
    const switches = this.config.switchRate && this.rng.chance(this.config.switchRate);
    const child = this.#add(genome, far ? this.#free() : target, energy, switches ? organism.founder ^ 1 : organism.founder, organism.id, organism.generation + 1);
    if (inherited.among !== undefined) child.among = inherited.among;
    if (this.config.amongRate && this.rng.chance(this.config.amongRate)) {
      child.among = Math.max(1, (child.among ?? this.config.mixAmong ?? 1) + (this.rng.chance(1 / 2) ? 1 : -1));
    }
    if (organism.dose !== undefined) {
      child.dose = organism.dose;
      if (this.config.doseRate && this.rng.chance(this.config.doseRate)) child.dose = Math.min(10, Math.max(0, child.dose + (this.rng.chance(1 / 2) ? 1 : -1)));
    }
    if (organism.afar !== undefined) {
      child.afar = organism.afar;
      if (this.config.afarRate && this.rng.chance(this.config.afarRate)) child.afar = Math.min(10, Math.max(0, child.afar + (this.rng.chance(1 / 2) ? 1 : -1)));
    }
    if (this.config.mixAnywhere === 'breeders') this.#breeders[this.totals.births % REMEMBERED] = organism;
    this.totals.births++;
  }

  #partner(parent          )                  {
    const { mixAnywhere, mixAmong, mixCost } = this.config;
    if (mixAmong) {
      const among = parent.among ?? mixAmong;
      if (mixCost) this.#spend(parent, Math.min(parent.energy, Math.round(mixCost * Math.max(0, Math.ceil(among) - 1))));
      return this.#chosen(parent, among);
    }
    if (mixAnywhere === 'breeders') {
      return this.#breeders.length ? this.#breeders[this.rng.below(this.#breeders.length)] : null;
    }
    if (mixAnywhere === 'nearest') return this.#nearest(parent);
    if (!mixAnywhere) return this.#grid[this.neighbour(parent.cell, 1 + this.rng.below(4))];
    let chosen = this.#living[this.rng.below(this.#living.length)];
    // The parent is among the living, so there is always someone in its zone.
    while (mixAnywhere === 'zone' && this.zoneOf(chosen.cell) !== this.zoneOf(parent.cell)) chosen = this.#living[this.rng.below(this.#living.length)];
    while (mixAnywhere === 'side' && chosen.founder % 2 !== parent.founder % 2) chosen = this.#living[this.rng.below(this.#living.length)];
    // Until the turn ends, the list of the living still holds those who just died.
    return chosen.alive ? chosen : null;
  }

  /** The living one the fewest steps away, across the edges too; one at random if several are as close. */
  #nearest(parent          )                  {
    const { width, height } = this.config;
    const steps = (from        , to        , size        ) => Math.min(Math.abs(from - to), size - Math.abs(from - to));
    let closest             = [];
    let fewest = Infinity;
    for (const other of this.#living) {
      // Until the turn ends, the list of the living still holds those who just died.
      if (other === parent || !other.alive) continue;
      const away = steps(parent.cell % width, other.cell % width, width)
        + steps(Math.floor(parent.cell / width), Math.floor(other.cell / width), height);
      if (away < fewest) [closest, fewest] = [[other], away];
      else if (away === fewest) closest.push(other);
    }
    return closest.length ? closest[this.rng.below(closest.length)] : null;
  }

  /** Meets some of the living, or of the latest breeders, dead or alive, and keeps the most alike, or whom `mixKeeps` says, the first one if tied; itself does not count. */
  #chosen(parent          , among        )                  {
    const breeders = this.config.mixAnywhere === 'breeders';
    const group = breeders ? this.#breeders : this.#living;
    if (group.length === 0) return null;
    let best                  = null;
    let highest = -Infinity;
    const keeps = this.config.mixKeeps?.[parent.founder % 2] ?? 'like';
    for (let i = 0; i < among; i++) {
      const met = group[this.rng.below(group.length)];
      // Until the turn ends, the list of the living still holds those who just died.
      if (met === parent || (!breeders && !met.alive)) continue;
      if (this.config.mixBlind || keeps === 'first') return met;
      const alike = likeness(parent.genome, met.genome);
      if (keeps === 'stranger') {
        if (alike < KIN) return met;
        best ??= met;
        continue;
      }
      const value = keeps === 'unlike' ? -alike : alike;
      if (value > highest) [best, highest] = [met, value];
    }
    return best;
  }

  /** What a child receives before mutating. It looks for a partner only once, and there may be none. */
  #inherited(parent          )                                     {
    const odd = parent.founder % 2 === 1;
    const common = odd ? (this.config.oddMixRate ?? this.config.mixRate) : this.config.mixRate;
    const rate = parent.dose !== undefined ? parent.dose / 10 : common;
    if (!rate || (this.config.mixOnly && odd) || !this.rng.chance(rate)) return parent;
    const partner = this.#partner(parent);
    if (!partner || partner === parent) return parent;
    this.observer?.mixed?.(parent, partner);
    const mixed = (this.config.mixAligned ? mixAligned : mix)(parent.genome, partner.genome, this.rng);
    const genome = this.config.oddNoise && odd ? noise(parent.genome, mixed, this.rng) : mixed;
    return { genome, among: parent.among !== undefined && this.rng.chance(1 / 2) ? partner.among : parent.among };
  }

  #add(
    genome        , cell        , energy        , founder        , parentId               , generation        ,
  )           {
    const organism           = {
      id: this.#nextId++, parentId, founder, generation, cell, energy, alive: true,
      genome, registers: new Int32Array(8), pc: 0,
    };
    this.#grid[cell] = organism;
    this.#living.push(organism);
    return organism;
  }

  /** A free cell at random; there must be one. */
  #free()         {
    let cell = this.rng.below(this.#grid.length);
    while (this.#grid[cell]) cell = this.rng.below(this.#grid.length);
    return cell;
  }

  #spend(organism          , amount        )       {
    organism.energy -= amount;
    this.totals.dissipated += amount;
  }

  #kill(organism          )       {
    organism.alive = false;
    this.#grid[organism.cell] = null;
  }

  #prune()       {
    this.#living = this.#living.filter((organism) => organism.alive);
  }
}
