                                                          

export const NEWBORN = 0;
export const PEACEFUL = 1;
export const THIEF = 2;

/** Share of lifetime gains from which an organism is drawn as a thief. */
export const THIEF_SHARE = 0.05;

                        
                
                 
 

/** Judges an organism by what it has gained in its life, not by its genes. */
export function classify(eaten        , stolen        )         {
  const total = eaten + stolen;
  if (total === 0) return NEWBORN;
  return stolen / total >= THIEF_SHARE ? THIEF : PEACEFUL;
}

const NOTHING                  = { eaten: 0, stolen: 0 };

export class Tracker                     {
  /** Pairs of cells, attacker and victim, of the attacks since the last clearing. */
  flashes           = [];
  #gains = new Map               ();

  ate(eater          , amount        )       {
    this.#of(eater.id).eaten += amount;
  }

  attacked(attacker          , victim          , _lost        , gained        )       {
    this.#of(attacker.id).stolen += gained;
    this.flashes.push(attacker.cell, victim.cell);
  }

  /** Organisms being followed. */
  get size()         {
    return this.#gains.size;
  }

  gains(id        )                  {
    return this.#gains.get(id) ?? NOTHING;
  }

  /** Drops everybody who is not among the living. */
  forget(living                     )       {
    this.#gains = new Map(living.map(({ id }) => [id, this.#of(id)]));
  }

  #of(id        )        {
    let gains = this.#gains.get(id);
    if (!gains) this.#gains.set(id, gains = { eaten: 0, stolen: 0 });
    return gains;
  }
}
