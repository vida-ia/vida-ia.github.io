import type { Genome } from '../../src/sim/genome.ts';
import type { Rng } from '../../src/sim/rng.ts';

/** Instructions that are not the same in the same place, with the missing ones of the shorter program among them. */
export function differences(a: Genome, b: Genome): number {
  let count = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i += 3) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) count++;
  return count;
}

/** Copy of the key with one place, chosen at random, made like the host: its instruction there, or none if the host has none. */
export function approach(key: Genome, host: Genome, rng: Rng): Genome {
  const at = rng.below(Math.max(key.length, host.length) / 3) * 3;
  if (at >= host.length) return key.slice(0, key.length - 3);
  if (at < key.length) {
    const out = key.slice();
    out.set(host.subarray(at, at + 3), at);
    return out;
  }
  // The key is shorter: it grows by the next instruction of the host.
  const out = new Uint8Array(key.length + 3);
  out.set(key);
  out.set(host.subarray(key.length, key.length + 3), key.length);
  return out;
}

/** Two rows of the table below, used again in every call because there are millions. */
let [above, current] = [new Int32Array(300), new Int32Array(300)];

/** Whether at most that many instructions must change, enter or leave to turn one program into the other. */
export function within(a: Genome, b: Genome, limit: number): boolean {
  if (Math.abs(a.length - b.length) > limit * 3) return false;
  // What both share at either end never costs anything.
  const same = (x: number, y: number) => a[x] === b[y] && a[x + 1] === b[y + 1] && a[x + 2] === b[y + 2];
  let first = 0;
  let [endA, endB] = [a.length, b.length];
  while (first < endA && first < endB && same(first, first)) first += 3;
  while (endA > first && endB > first && same(endA - 3, endB - 3)) [endA, endB] = [endA - 3, endB - 3];
  const [n, m] = [(endA - first) / 3, (endB - first) / 3];
  if (Math.max(n, m) <= limit) return true;
  if (limit === 0) return false;
  // Only the cells near the diagonal can be within the limit; those outside count as too far.
  for (let j = 0; j <= m; j++) above[j] = j;
  for (let i = 1; i <= n; i++) {
    const from = Math.max(1, i - limit);
    const to = Math.min(m, i + limit);
    current[from - 1] = from === 1 ? i : limit + 1;
    let least = current[from - 1];
    for (let j = from; j <= to; j++) {
      const swap = above[j - 1] + (same(first + (i - 1) * 3, first + (j - 1) * 3) ? 0 : 1);
      const skip = Math.min(j < i + limit ? above[j] : limit, current[j - 1]) + 1;
      current[j] = swap < skip ? swap : skip;
      if (current[j] < least) least = current[j];
    }
    if (least > limit) return false;
    [above, current] = [current, above];
  }
  return above[m] <= limit;
}

export interface ParasiteRules {
  /** Chance of entering a host is this to the power of the instructions in which it differs from the key. */
  fit: number;
  /** Differences are counted once both programs are lined up, so that an instruction more or less does not move the rest. */
  aligned?: boolean;
  /** Chance of dying in a tick without entering anyone. */
  death: number;
  /** Parasites that leave a dead host. */
  brood: number;
  /** Chance that one of them carries the program of that host as its key instead of the key of its parent. */
  learn: number;
  /** If given, those that would learn carry this instead: a changed copy of the key of their parent, that may depend on the host. */
  mutated?: (key: Genome, host: Genome) => Genome;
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

  /** Most differences that it gets over this time: at least d with a chance of fit to the power of d. */
  #reach(fit: number): number {
    let reach = 0;
    while (this.#rng.chance(fit)) reach++;
    return reach;
  }

  /** One tick over a world with that many cells; returns the cells of the hosts that die. */
  step(cells: number, hostAt: (cell: number) => Genome | null): Set<number> {
    const { fit, death, brood, learn, mutated, most, aligned } = this.#rules;
    const next: Genome[] = [];
    const dead = new Set<number>();
    for (const key of this.keys) {
      if (this.#rng.chance(death)) continue;
      const cell = this.#rng.below(cells);
      const host = dead.has(cell) ? null : hostAt(cell);
      const enters = host && (aligned ? within(host, key, this.#reach(fit)) : this.#rng.chance(fit ** differences(host, key)));
      if (!enters) {
        next.push(key);
        continue;
      }
      dead.add(cell);
      // Programs never change during a life, so the key can be the program itself.
      for (let i = 0; i < brood; i++) next.push(this.#rng.chance(learn) ? (mutated ? mutated(key, host) : host) : key);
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
