import type { Genome } from '../../src/sim/genome.ts';
import type { Rng } from '../../src/sim/rng.ts';

/** Instructions that are not the same in the same place, with the missing ones of the shorter program among them. */
export function differences(a: Genome, b: Genome): number {
  let count = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i += 3) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) count++;
  return count;
}

export interface ParasiteRules {
  /** Chance of entering a host is this to the power of the instructions in which it differs from the key. */
  fit: number;
  /** Chance of dying in a tick without entering anyone. */
  death: number;
  /** Parasites that leave a dead host. */
  brood: number;
  /** Chance that one of them carries the program of that host as its key instead of the key of its parent. */
  learn: number;
  /** If given, those that would learn carry this copy of the key of their parent instead, and nobody looks at the host. */
  mutated?: (key: Genome) => Genome;
  /** Most parasites that the world holds. */
  most: number;
}

/** Parasites with a key each: the program that they know how to enter. They fall on cells at random, kill whom they enter and leave a brood there. */
export class Parasites {
  keys: Genome[];
  readonly #rules: ParasiteRules;
  readonly #rng: Rng;

  constructor(rules: ParasiteRules, keys: readonly Genome[], rng: Rng) {
    this.#rules = rules;
    this.keys = [...keys];
    this.#rng = rng;
  }

  /** One tick over a world with that many cells; returns the cells of the hosts that die. */
  step(cells: number, hostAt: (cell: number) => Genome | null): Set<number> {
    const { fit, death, brood, learn, mutated, most } = this.#rules;
    const next: Genome[] = [];
    const dead = new Set<number>();
    for (const key of this.keys) {
      if (this.#rng.chance(death)) continue;
      const cell = this.#rng.below(cells);
      const host = dead.has(cell) ? null : hostAt(cell);
      if (!host || !this.#rng.chance(fit ** differences(host, key))) {
        next.push(key);
        continue;
      }
      dead.add(cell);
      // Programs never change during a life, so the key can be the program itself.
      for (let i = 0; i < brood; i++) next.push(this.#rng.chance(learn) ? (mutated ? mutated(key) : host) : key);
    }
    // Over the limit, those that stay are chosen at random.
    while (next.length > most) {
      next[this.#rng.below(next.length)] = next[next.length - 1];
      next.pop();
    }
    this.keys = next;
    return dead;
  }
}
