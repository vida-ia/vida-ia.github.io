/** Preregistered analysis: needs the 60 worlds of runs/030 and the results of 029; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readOrganisms } from '../../src/io/files.ts';
import { disassemble, fromHex } from '../../src/sim/genome.ts';
import { fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const REACTS = 0.2;
const STEP = 32;
interface World { seed: number; population: number; theft: number; length: number; long: number; measured: number; saved: number; calm: number }
const worlds: World[] = Array.from({ length: 60 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/030/${30001 + i}.json`), 'utf8')));
if (worlds.some((w) => w.measured === 0)) throw new Error('a population could not be measured');
const { worlds: stepped }: { worlds: Omit<World, 'long'>[] } =
  JSON.parse(readFileSync(path('../029-evolucion-sin-precio/results.json'), 'utf8'));
const compare = (test: (w: Omit<World, 'long'>) => boolean) => {
  const [free, step] = [worlds.filter(test).length, stepped.filter(test).length];
  return { free, step, p: fisherP(free, worlds.length, step, stepped.length) };
};
const reacting = worlds.filter((w) => w.saved >= REACTS);
const summary = {
  withTheft: worlds.filter((w) => w.theft >= 0.02).length,
  longer: compare((w) => w.length > STEP),
  reacts: compare((w) => w.saved >= REACTS),
  reacting: reacting.map(({ seed, saved, theft, length }) => ({ seed, saved, theft, length })),
  // Leaving on the first turn leaves nothing to save.
  noRoom: compare((w) => w.calm < 1 + REACTS),
  medianLength: { free: median(worlds.map((w) => w.length)), step: median(stepped.map((w) => w.length)) },
  medianLong: median(worlds.map((w) => w.long)), medianSaved: median(worlds.map((w) => w.saved)),
};
console.log(JSON.stringify(summary, null, 1));
for (const { seed } of reacting) {
  const counts = new Map<string, number>();
  for (const { genome } of readOrganisms(path(`../../runs/030/${seed}.jsonl`))) counts.set(genome, (counts.get(genome) ?? 0) + 1);
  const [genome, copies] = [...counts].sort((a, b) => b[1] - a[1])[0];
  console.log(`\n${seed}, ${copies} copies\n${disassemble(fromHex(genome))}`);
}
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds })}\n`);
