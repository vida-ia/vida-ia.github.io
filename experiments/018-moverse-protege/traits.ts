import { INVADER } from '../invade.ts';
import { residentWorld } from '../challenge.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import type { World } from '../../src/sim/world.ts';

/** How a settled population behaves, averaged over the measured ticks. */
export interface Traits {
  population: number;
  /** Median energy of the living. */
  energy: number;
  /** Births for every thousand organisms and tick. */
  births: number;
  /** Share of organisms that change cell in a tick. */
  moving: number;
  /** Occupied neighbour cells per organism, divided by what a random layout would give. */
  crowding: number;
  /** Of those with some neighbour, share that moves; divided by the share that moves among those without. */
  fleeing: number;
}

const middle = (values: number[]) => values.sort((a, b) => a - b)[values.length >> 1];

/** Measures the residents of a world for some ticks, ignoring thieves. */
export function measure(world: World, ticks: number): Traits {
  const cells = world.food.length;
  const sums = { population: 0, energy: 0, births: 0, moving: 0, crowding: 0 };
  const moved = { near: 0, nearAll: 0, far: 0, farAll: 0 };
  for (let t = 0; t < ticks; t++) {
    const before = world.organisms().filter((o) => o.founder !== INVADER).map((organism) => {
      let neighbours = 0;
      for (let dir = 1; dir <= 4; dir++) if (world.organismAt(world.neighbour(organism.cell, dir))) neighbours++;
      return { organism, cell: organism.cell, neighbours };
    });
    if (before.length === 0) throw new Error('no residents to measure');
    const births = world.totals.births;
    const living = world.organisms().length;
    sums.population += before.length;
    sums.energy += middle(before.map(({ organism }) => organism.energy));
    sums.crowding += before.reduce((sum, b) => sum + b.neighbours, 0) / before.length / ((4 * (living - 1)) / (cells - 1));
    world.step();
    sums.births += (1000 * (world.totals.births - births)) / living;
    let moves = 0;
    for (const { organism, cell, neighbours } of before) {
      const changed = organism.cell === cell ? 0 : 1;
      moves += changed;
      if (neighbours > 0) { moved.near += changed; moved.nearAll++; } else { moved.far += changed; moved.farAll++; }
    }
    sums.moving += moves / before.length;
  }
  const rate = (hits: number, all: number) => (all === 0 ? 0 : hits / all);
  return {
    population: sums.population / ticks, energy: sums.energy / ticks, births: sums.births / ticks,
    moving: sums.moving / ticks, crowding: sums.crowding / ticks,
    fleeing: rate(moved.near, moved.nearAll) / Math.max(1e-9, rate(moved.far, moved.farAll)),
  };
}

/** Traits of the residents just before the thieves would arrive. */
export function profile(config: SimConfig, seed: number, residents: readonly Genome[]): Traits {
  const world = residentWorld(config, seed, residents, residents);
  for (let i = 0; i < 1_800; i++) world.step();
  return measure(world, 200);
}

