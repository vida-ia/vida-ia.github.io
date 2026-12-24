import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import type { World } from '../../src/sim/world.ts';
import { implant } from '../implant.ts';
import { reaction } from '../reaction.ts';

export const KINDS = ['skittish', 'frozen', 'original'] as const;
export type Sown = Record<(typeof KINDS)[number], Genome>;

export interface Place {
  at: number;
  /** Mean turns before leaving the cell after a bite. */
  original: number;
  skittish: number;
  frozen: number;
  genomes: Sown;
}

/**
 * Puts the reflex where it makes the genome leave soonest after a bite; on ties, where the frozen one takes longest.
 * Nothing about how it competes is used. Null if the genome admits no implant or cannot be measured.
 */
export function bestPlace(config: SimConfig, genome: Genome, seeds: readonly number[]): Place | null {
  const turns = (g: Genome) => {
    const r = reaction(config, g, seeds);
    return r && r.calm - r.saved;
  };
  const original = turns(genome);
  if (original === null) return null;
  let best: Place | null = null;
  for (let at = 0; at <= genome.length / 3; at++) {
    const implanted = implant(genome, at);
    if (!implanted) continue;
    const [skittish, frozen] = [turns(implanted.skittish), turns(implanted.frozen)];
    if (skittish === null || frozen === null) continue;
    if (best && (skittish > best.skittish || (skittish === best.skittish && frozen <= best.frozen))) continue;
    best = { at, original, skittish, frozen, genomes: { ...implanted, original: genome } };
  }
  return best;
}

/** Turns a share of the living, 5 % by default, into each kind, lets them live and counts their living descendants. */
export function sow(
  world: World, genomes: Sown, ticks: number, share = 0.05,
): Record<(typeof KINDS)[number], number> {
  const candidates = world.organisms().slice();
  const each = Math.round(candidates.length * share);
  for (let i = 0; i < each * KINDS.length; i++) {
    const [organism] = candidates.splice(world.rng.below(candidates.length), 1);
    const kind = i % KINDS.length;
    organism.genome = genomes[KINDS[kind]];
    organism.registers.fill(0);
    organism.pc = 0;
    organism.founder = -1 - kind;
  }
  for (let i = 0; i < ticks; i++) world.step();
  const count = (kind: number) => world.organisms().filter((o) => o.founder === -1 - kind).length;
  return { skittish: count(0), frozen: count(1), original: count(2) };
}
