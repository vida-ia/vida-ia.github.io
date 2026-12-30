import { OP } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';

/** Places of the instructions that could ever run, whichever way each condition goes. */
export function reachable(genome: Genome): Set<number> {
  const count = genome.length / 3;
  const seen = new Set<number>();
  const todo = [0];
  while (todo.length > 0) {
    const at = todo.pop()!;
    if (seen.has(at)) continue;
    seen.add(at);
    const op = genome[at * 3] % 16;
    const landing = (((at + ((genome[at * 3 + 2] << 24) >> 24)) % count) + count) % count;
    if (op !== OP.JMP) todo.push((at + 1) % count);
    if (op === OP.JMP || op === OP.JZ || op === OP.JGT) todo.push(landing);
  }
  return seen;
}

/** Programs never change during a life, so each one is worked out once. */
const known = new WeakMap<Genome, Genome>();

/** The program without what can never run. */
export function core(genome: Genome): Genome {
  let found = known.get(genome);
  if (!found) {
    const live = reachable(genome);
    found = live.size === genome.length / 3 ? genome : genome.filter((_, i) => live.has(Math.floor(i / 3)));
    known.set(genome, found);
  }
  return found;
}
