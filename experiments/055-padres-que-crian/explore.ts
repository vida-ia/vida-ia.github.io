/** Post hoc, not preregistered. Usage: explore.ts SEED. With how much energy each final program reproduces, alone and without moving targets. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
const saved = JSON.parse(readFileSync(path(`../../runs/055/${seed}-genomes.json`), 'utf8')) as Record<'plain' | 'breeders' | 'living', string[]>;
const small = { ...withoutMutation(loadConfig(path('../baseline.json'))), width: 16, height: 16, packetsPerTick: 6 };
const ENERGIES = [100, 300, 1_000, 3_000, 10_000];
/** Whether it has a child within 60 ticks when it starts with that energy. */
const breeds = (genome: Genome, energy: number, s: number) => {
  const world = new World(small, s, []);
  while (world.totals.injected < 2_000) world.dropPackets();
  world.place(genome, 136, energy, 0);
  for (let i = 0; i < 60 && world.organisms().length > 0; i++) world.step();
  return world.totals.births > 0;
};
const rng = new Rng(seed);
console.log(JSON.stringify({
  seed,
  ...Object.fromEntries((['plain', 'breeders', 'living'] as const).map((future) => {
    const genomes = Array.from({ length: 100 }, () => fromHex(saved[future][rng.below(saved[future].length)]));
    return [future, ENERGIES.map((energy) => genomes.filter((g, i) => breeds(g, energy, i)).length)];
  })),
}));
