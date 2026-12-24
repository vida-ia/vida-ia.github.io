import { releaseThieves, residentWorld } from '../../experiments/challenge.ts';
import { disarm } from '../../experiments/disarm.ts';
import { FOUNDERS, REFLEX } from '../../experiments/founders.ts';
import { INVADER } from '../../experiments/invade.ts';
import { stockedWorld } from '../../experiments/stocked.ts';
import { sideBySide } from '../../experiments/transplant.ts';
import { ANCESTOR } from '../sim/ancestor.ts';
import type { SimConfig } from '../sim/config.ts';
import type { Organism, World } from '../sim/world.ts';
import type { Genome } from '../sim/genome.ts';
import { ARRIVAL } from './scenes.ts';
import type { Founder } from './scenes.ts';
import { NEWBORN, PEACEFUL, THIEF, Tracker, classify } from './tracker.ts';

const WINDOW = 1_000;

export interface Selected {
  id: number;
  kind: number;
  parentId: number | null;
  alive: boolean;
  /** Last tick in which it was seen alive. */
  tick: number;
  cell: number;
  energy: number;
  generation: number;
  eaten: number;
  stolen: number;
  genome: Uint8Array;
  registers: Int32Array;
  pc: number;
}

/** Everything the page draws. The arrays about organisms share their order. */
export interface Snapshot {
  tick: number;
  extinct: boolean;
  /** Energy gained since the start, as in the experiment files. */
  eaten: number;
  stolen: number;
  /** Share of the energy gained by theft in the last one to two thousand ticks. */
  theft: number;
  /** The same share for every thousand ticks since the start. */
  history: number[];
  /** Living creatures in each zone, west to east; empty in a world without zones. */
  zones: number[];
  /** Energy in each cell, up to 255: what lies beyond looks the same. */
  food: Uint8Array;
  ids: Uint32Array;
  cells: Uint16Array;
  energies: Float32Array;
  kinds: Uint8Array;
  /** Pairs of cells, attacker and victim, of the last tick. */
  flashes: Uint16Array;
  selected: Selected | null;
}

const share = (eaten: number, stolen: number) => (stolen === 0 ? 0 : stolen / (eaten + stolen));

/** A world of the experiments together with what the viewer needs to know about it. */
export class Session {
  readonly world: World;
  #tracker = new Tracker();
  #history: number[] = [];
  #marks = [{ eaten: 0, stolen: 0 }];
  #selected: Selected | null = null;

  /** Thieves that arrive at a known tick; then everybody is drawn by origin instead of by conduct. */
  readonly #released: readonly Genome[] | null;

  constructor(world: World, released: readonly Genome[] | null = null) {
    this.world = world;
    this.#released = released;
    world.observer = this.#tracker;
  }

  get extinct(): boolean {
    return this.world.organisms().length === 0;
  }

  step(): void {
    const { world } = this;
    this.#tracker.flashes = [];
    if (this.#released && world.tick === ARRIVAL) releaseThieves(world, this.#released);
    world.step();
    if (this.#selected?.alive) this.#follow();
    if (world.tick % WINDOW === 0) {
      const { eaten, stolen } = world.totals;
      const last = this.#marks.at(-1)!;
      this.#history.push(share(eaten - last.eaten, stolen - last.stolen));
      this.#marks = [last, { eaten, stolen }];
      this.#tracker.forget(world.organisms());
    }
  }

  select(id: number | null): void {
    const organism = id === null ? undefined : this.world.organisms().find((o) => o.id === id);
    this.#selected = organism ? this.#describe(organism) : null;
    this.#organism = organism ?? null;
  }

  snapshot(): Snapshot {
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

  #organism: Organism | null = null;

  #kind(organism: Organism): number {
    const { eaten, stolen } = this.#tracker.gains(organism.id);
    if (!this.#released) return classify(eaten, stolen);
    if (organism.founder === INVADER) return THIEF;
    return eaten + stolen === 0 ? NEWBORN : PEACEFUL;
  }

  #follow(): void {
    const organism = this.#organism!;
    this.#selected = organism.alive ? this.#describe(organism) : { ...this.#selected!, alive: false };
  }

  #describe(organism: Organism): Selected {
    const { id, parentId, alive, cell, energy, generation, genome, registers, pc } = organism;
    return {
      id, kind: this.#kind(organism), parentId, alive, tick: this.world.tick, cell, energy, generation, ...this.#tracker.gains(id),
      genome: genome.slice(), registers: registers.slice(), pc,
    };
  }
}

const PROGRAMS: Record<Founder, Genome> = { ancestor: ANCESTOR, ...FOUNDERS, ...REFLEX };

export function openWorld(config: SimConfig, { seed, founder }: { seed: number; founder: Founder }): Session {
  return new Session(stockedWorld(config, seed, PROGRAMS[founder]));
}

/** Crumbs in the west and feasts in the east, as in experiment 035. */
export function openZones(config: SimConfig, seed: number): Session {
  return new Session(stockedWorld(sideBySide(config, 'feasts'), seed));
}

/** The first of the six trials that experiment 016 ran with every population. */
export function openChallenge(config: SimConfig, population: readonly Genome[], thieves: readonly Genome[]): Session {
  const residents = population.map(disarm);
  return new Session(residentWorld(config, 1, residents, residents), thieves);
}
