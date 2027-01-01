import type { Genome } from '../../src/sim/genome.ts';
import type { Rng } from '../../src/sim/rng.ts';
import { mix as mixed } from '../../src/sim/mixing.ts';
import { within } from '../102-parasitos/parasites.ts';

export interface Parasite {
  /** The program that it knows how to enter. */
  key: Genome;
  /** Young that it leaves in a dead host. */
  brood: number;
  cell: number;
  /** If given, whether its young mix, with the chance of `mix`; all mix if missing. */
  mixes?: boolean;
}

export interface Rules {
  /** Chance of entering a host is this to the power of the instructions in which it differs from the key, once lined up. */
  fit: number;
  /** Chance of dying in a tick without entering anyone. */
  death: number;
  /** Chance that a young one carries the program of the host as its key instead of the key of its parent. */
  learn: number;
  /** Most parasites that the world holds. */
  most: number;
  /** Chance that a young one inherits one more or one fewer. */
  change: number;
  /** Cells that it moves at most each way in a tick; to any cell if null. */
  reach: number | null;
  width: number;
  height: number;
  /** If given, all leave so many young, and the number that they inherit does nothing. */
  fixed?: number;
  /** If given, leaving more young shortens life. Half of `death` is for all; the other half grows with the square of the young, and is whole for those that leave so many. */
  price?: number;
  /** Chance that a young one that does not learn takes a block of the key of any parasite alive when the tick began, as the hosts that mix do with programs; never if missing. */
  mix?: number;
  /** Chance that a young one has the other habit of mixing, if its mother has one; 0 if missing. */
  switches?: number;
  /** The young are born anywhere instead of where their host died. */
  scatter?: true;
}

/** Like the parasites of experiment 102, but how many young each one leaves is inherited, and they can stay near where they were born. */
export class Spreading {
  all: Parasite[];
  readonly #rules: Rules;
  readonly #rng: Rng;

  constructor(rules: Rules, all: readonly Parasite[], rng: Rng) {
    this.#rules = rules;
    this.all = [...all];
    this.#rng = rng;
  }

  #move(cell: number): number {
    const { reach, width, height } = this.#rules;
    if (reach === null) return this.#rng.below(width * height);
    const along = (at: number, size: number) => (at + this.#rng.below(2 * reach + 1) - reach + size) % size;
    const x = along(cell % width, width);
    return along(Math.floor(cell / width), height) * width + x;
  }

  #inherited(brood: number): number {
    if (!this.#rng.chance(this.#rules.change)) return brood;
    return Math.max(0, brood + (this.#rng.chance(1 / 2) ? 1 : -1));
  }

  /** One tick; returns the cells of the hosts that die. */
  step(hostAt: (cell: number) => Genome | null): Set<number> {
    const { fit, death, learn, most, fixed, price, mix, switches, scatter, width, height } = this.#rules;
    const rng = this.#rng;
    const next: Parasite[] = [];
    const dead = new Set<number>();
    for (const { key, brood, cell: from, mixes } of this.all) {
      if (rng.chance(price ? (death * (1 + ((fixed ?? brood) / price) ** 2)) / 2 : death)) continue;
      const cell = this.#move(from);
      const host = dead.has(cell) ? null : hostAt(cell);
      // Differences that it gets over this time: at least d with a chance of fit to the power of d.
      let limit = 0;
      if (host) while (rng.chance(fit)) limit++;
      if (!host || !within(host, key, limit)) {
        next.push(mixes === undefined ? { key, brood, cell } : { key, brood, cell, mixes });
        continue;
      }
      dead.add(cell);
      for (let i = 0; i < (fixed ?? brood); i++) {
        const young: Parasite = { key: rng.chance(learn) ? host : mix && mixes !== false && rng.chance(mix) ? mixed(key, this.all[rng.below(this.all.length)].key, rng) : key, brood: this.#inherited(brood), cell: scatter ? rng.below(width * height) : cell };
        if (mixes !== undefined) young.mixes = switches && rng.chance(switches) ? !mixes : mixes;
        next.push(young);
      }
    }
    // Over the limit, those that stay are chosen at random.
    while (next.length > most) {
      next[rng.below(next.length)] = next[next.length - 1];
      next.pop();
    }
    this.all = next;
    return dead;
  }
}
