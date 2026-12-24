import { OP } from '../src/sim/genome.ts';
import type { Genome } from '../src/sim/genome.ts';
import type { World } from '../src/sim/world.ts';

/** "ready" is one substitution away from "armed": it already looks in a direction and skips when nobody is there. */
export type SightState = 'none' | 'ready' | 'armed';

/** Start of every block RAND d, SENSE_ORG s d, JZ s +2, followed by an instruction whose operand is d. */
function blocks(genome: Genome): number[] {
  const found = [];
  for (let at = 0; at + 12 <= genome.length; at += 3) {
    const op = (i: number) => genome[at + 3 * i] % 16;
    const a = (i: number) => genome[at + 3 * i + 1] % 8;
    const b = (i: number) => genome[at + 3 * i + 2];
    if (op(0) === OP.RAND && b(0) >= 2 && op(1) === OP.SENSE_ORG && b(1) % 8 === a(0) && a(1) !== a(0)
      && op(2) === OP.JZ && a(2) === a(1) && b(2) === 2 && a(3) === a(0)) found.push(at);
  }
  return found;
}

export function sightState(genome: Genome): SightState {
  const found = blocks(genome);
  if (found.length === 0) return 'none';
  return found.some((at) => genome[at + 9] % 16 === OP.ATTACK) ? 'armed' : 'ready';
}

/** Copy of the genome with an ATTACK at the end of every sight block. */
export function armSight(genome: Genome): Genome {
  const out = genome.slice();
  for (const at of blocks(genome)) out[at + 9] = OP.ATTACK;
  return out;
}

/** Follows a world tick by tick and records when an unarmed parent has an armed child. */
export class OriginCounter {
  /** Tick of every independent origin. */
  readonly ticks: number[] = [];
  #world: World;
  #states = new Map<number, SightState>();
  #lastId = -1;

  constructor(world: World) {
    this.#world = world;
    this.#scan();
  }

  /** Call after every step. Children that die in the tick of their birth are not seen. */
  update(): void {
    this.#scan();
    if (this.#world.tick % 1000 === 0) {
      this.#states = new Map(this.#world.organisms().map(({ id }) => [id, this.#states.get(id)!]));
    }
  }

  /** Living organisms in the given state. */
  count(state: SightState): number {
    return this.#world.organisms().filter(({ id }) => this.#states.get(id) === state).length;
  }

  #scan(): void {
    const living = this.#world.organisms();
    const newest = this.#lastId;
    // Newborns are always at the end, in order of birth.
    for (let i = living.length - 1; i >= 0 && living[i].id > newest; i--) {
      const { id, parentId, genome } = living[i];
      const state = sightState(genome);
      this.#states.set(id, state);
      if (id > this.#lastId) this.#lastId = id;
      // Newborns do not act in their first tick, so the parent is already known.
      if (state === 'armed' && parentId !== null && this.#states.get(parentId) !== 'armed') this.ticks.push(this.#world.tick);
    }
  }
}
