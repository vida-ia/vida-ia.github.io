import type { Genome } from '../src/sim/genome.ts';
import type { World } from '../src/sim/world.ts';

export interface Birth { id: number; parentId: number | null; tick: number; genome: Genome }

/** Remembers the ancestors of the living. Call observe() after creating the world and after every step. */
export class Genealogy {
  #births = new Map<number, Birth>();
  #lastId = -1;

  observe(world: World): void {
    const living = world.organisms();
    // Organisms are ordered by id, so the new ones are at the end.
    for (let i = living.length - 1; i >= 0 && living[i].id > this.#lastId; i--) {
      const { id, parentId, genome } = living[i];
      this.#births.set(id, { id, parentId, tick: world.tick, genome });
    }
    this.#lastId = Math.max(this.#lastId, living.at(-1)?.id ?? -1);
    if (world.tick % 1000 === 0) this.#prune(world);
  }

  /** From the founder to the given organism. */
  lineage(id: number): Birth[] {
    const path: Birth[] = [];
    for (let at: number | null = id; at !== null;) {
      const birth = this.#births.get(at);
      if (!birth) throw new Error(`unknown organism ${at}`);
      path.push(birth);
      at = birth.parentId;
    }
    return path.reverse();
  }

  #prune(world: World): void {
    const kept = new Map<number, Birth>();
    for (const { id } of world.organisms()) {
      for (let at: number | null = id; at !== null && !kept.has(at);) {
        const birth: Birth = this.#births.get(at)!;
        kept.set(at, birth);
        at = birth.parentId;
      }
    }
    this.#births = kept;
  }
}
