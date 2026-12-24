import type { Observer, Organism } from '../sim/world.ts';

export const NEWBORN = 0;
export const PEACEFUL = 1;
export const THIEF = 2;

/** Share of lifetime gains from which an organism is drawn as a thief. */
export const THIEF_SHARE = 0.05;

export interface Gains {
  eaten: number;
  stolen: number;
}

/** Judges an organism by what it has gained in its life, not by its genes. */
export function classify(eaten: number, stolen: number): number {
  const total = eaten + stolen;
  if (total === 0) return NEWBORN;
  return stolen / total >= THIEF_SHARE ? THIEF : PEACEFUL;
}

const NOTHING: Readonly<Gains> = { eaten: 0, stolen: 0 };

export class Tracker implements Observer {
  /** Pairs of cells, attacker and victim, of the attacks since the last clearing. */
  flashes: number[] = [];
  #gains = new Map<number, Gains>();

  ate(eater: Organism, amount: number): void {
    this.#of(eater.id).eaten += amount;
  }

  attacked(attacker: Organism, victim: Organism, _lost: number, gained: number): void {
    this.#of(attacker.id).stolen += gained;
    this.flashes.push(attacker.cell, victim.cell);
  }

  /** Organisms being followed. */
  get size(): number {
    return this.#gains.size;
  }

  gains(id: number): Readonly<Gains> {
    return this.#gains.get(id) ?? NOTHING;
  }

  /** Drops everybody who is not among the living. */
  forget(living: readonly Organism[]): void {
    this.#gains = new Map(living.map(({ id }) => [id, this.#of(id)]));
  }

  #of(id: number): Gains {
    let gains = this.#gains.get(id);
    if (!gains) this.#gains.set(id, gains = { eaten: 0, stolen: 0 });
    return gains;
  }
}
