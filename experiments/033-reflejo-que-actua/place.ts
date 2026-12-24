import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import type { Sown } from '../031-siembra/sow.ts';
import { implant } from '../implant.ts';
import { reaction } from '../reaction.ts';

export interface WorkingPlace {
  at: number;
  /** Mean turns before leaving the cell after a bite, on seeds not used to choose the place. */
  original: number;
  skittish: number;
  frozen: number;
  /** Turns that fleeing saves against the better of the other two. */
  gain: number;
  genomes: Sown;
}

function turnsAfterBite(config: SimConfig, genome: Genome, seeds: readonly number[]): number | null {
  const r = reaction(config, genome, seeds);
  return r && r.calm - r.saved;
}

/** Puts the reflex where fleeing saves most, and measures it again on other seeds. Null if it cannot be measured. */
export function workingPlace(
  config: SimConfig, genome: Genome, choosing: readonly number[], checking: readonly number[],
): WorkingPlace | null {
  const alone = turnsAfterBite(config, genome, choosing);
  if (alone === null) return null;
  let best: { at: number; gain: number; genomes: Sown } | null = null;
  for (let at = 0; at <= genome.length / 3; at++) {
    const implanted = implant(genome, at);
    if (!implanted) continue;
    const skittish = turnsAfterBite(config, implanted.skittish, choosing);
    const frozen = turnsAfterBite(config, implanted.frozen, choosing);
    if (skittish === null || frozen === null) continue;
    const gain = Math.min(alone, frozen) - skittish;
    if (!best || gain > best.gain) best = { at, gain, genomes: { ...implanted, original: genome } };
  }
  if (!best) return null;
  const { at, genomes } = best;
  const [original, skittish, frozen] = [genomes.original, genomes.skittish, genomes.frozen]
    .map((g) => turnsAfterBite(config, g, checking));
  if (original === null || skittish === null || frozen === null) return null;
  return { at, original, skittish, frozen, gain: Math.min(original, frozen) - skittish, genomes };
}
