/** Preregistered analysis: needs the 60 worlds of runs/029 and the results of 023; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readOrganisms } from '../../src/io/files.ts';
import { disassemble, fromHex } from '../../src/sim/genome.ts';
import { fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const REACTS = 0.2;
interface World { seed: number; population: number; theft: number; length: number; measured: number; saved: number; calm: number }
const worlds: World[] = Array.from({ length: 60 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/029/${29001 + i}.json`), 'utf8')));
if (worlds.some((w) => w.measured === 0)) throw new Error('a population could not be measured');
const { pairs }: { pairs: { pair: number; theft: { saved: number } }[] } =
  JSON.parse(readFileSync(path('../023-reflejo-evolucionado/results.json'), 'utf8'));
const usual = pairs.filter((p) => p.theft.saved >= REACTS).length;
const reacting = worlds.filter((w) => w.saved >= REACTS);
const lengths = pairs.map((p) => median(readOrganisms(path(`../../runs/017/${p.pair}-theft.jsonl`)).map((o) => o.genome.length / 6)));
const summary = {
  withTheft: worlds.filter((w) => w.theft >= 0.02).length,
  reacting: reacting.map((w) => ({ seed: w.seed, saved: w.saved, theft: w.theft })),
  usual: `${usual}/${pairs.length}`, fisher: fisherP(reacting.length, worlds.length, usual, pairs.length),
  medianSaved: median(worlds.map((w) => w.saved)), medianCalm: median(worlds.map((w) => w.calm)),
  medianLength: { free: median(worlds.map((w) => w.length)), usual: median(lengths) },
};
console.log(JSON.stringify(summary, null, 1));
for (const { seed } of reacting) {
  const counts = new Map<string, number>();
  for (const { genome } of readOrganisms(path(`../../runs/029/${seed}.jsonl`))) counts.set(genome, (counts.get(genome) ?? 0) + 1);
  const [genome, copies] = [...counts].sort((a, b) => b[1] - a[1])[0];
  console.log(`\n${seed}, ${copies} copies\n${disassemble(fromHex(genome))}`);
}
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds })}\n`);
