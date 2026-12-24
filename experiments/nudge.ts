import { Rng } from '../src/sim/rng.ts';
import type { Organism, World } from '../src/sim/world.ts';
import { INVADER } from './invade.ts';

/** Pushes every resident, with the given probability, to a random neighbour cell if it is free. Uses its own random draws and returns how many moved. */
export function nudger(rate: number, seed: number): (world: World) => number {
  const rng = new Rng(seed);
  return (world) => {
    let pushed = 0;
    for (const organism of world.organisms().slice()) {
      if (organism.founder === INVADER) continue;
      const push = rng.below(1_000_000) < rate * 1_000_000;
      const dir = 1 + rng.below(4);
      if (push && world.displace(organism, dir)) pushed++;
    }
    return pushed;
  };
}

/**
 * Pushes the residents that have somebody next to them, with the given probability, to a random free neighbour cell. Returns how many moved.
 * It can be limited to some residents or to some kinds of neighbour, and cost energy to those who move; who cannot pay, or would be left with nothing, stays.
 */
export function avoider(
  rate: number, seed: number,
  { cost = 0, applies = () => true, from = () => true }: {
    cost?: number;
    applies?: (organism: Organism) => boolean;
    from?: (neighbour: Organism) => boolean;
  } = {},
): (world: World) => number {
  const rng = new Rng(seed);
  return (world) => {
    let pushed = 0;
    for (const organism of world.organisms().slice()) {
      if (organism.founder === INVADER || !applies(organism)) continue;
      const around = [1, 2, 3, 4].map((dir) => ({ dir, neighbour: world.organismAt(world.neighbour(organism.cell, dir)) }));
      const free = around.filter(({ neighbour }) => !neighbour).map(({ dir }) => dir);
      if (free.length === 0 || !around.some(({ neighbour }) => neighbour && from(neighbour))) continue;
      const dir = free[rng.below(free.length)];
      if (rng.below(1_000_000) >= rate * 1_000_000 || organism.energy <= cost) continue;
      world.displace(organism, dir);
      organism.energy -= cost;
      world.totals.dissipated += cost;
      pushed++;
    }
    return pushed;
  };
}

/** Notices who has been attacked since the last reset. Takes the place of the observer of the world. */
export function biteAlarm(world: World): { bitten: (organism: Organism) => boolean; reset: () => void } {
  const victims = new Set<Organism>();
  world.observer = { ate: () => {}, attacked: (_, victim) => { victims.add(victim); } };
  return { bitten: (organism) => victims.has(organism), reset: () => victims.clear() };
}

/**
 * Like avoider, but only for those attacked during the last tick. The first tick after it starts goes
 * unnoticed, because the alarm is set at the first call.
 */
export function biteAvoider(
  seed: number, { cost = 0, applies = () => true }: { cost?: number; applies?: (organism: Organism) => boolean } = {},
): (world: World) => number {
  let alarm: ReturnType<typeof biteAlarm> | null = null;
  const avoid = avoider(1, seed, { cost, applies: (o) => applies(o) && alarm!.bitten(o) });
  return (world) => {
    alarm ??= biteAlarm(world);
    const pushed = avoid(world);
    alarm.reset();
    return pushed;
  };
}
