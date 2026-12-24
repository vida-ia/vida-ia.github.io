/**
 * Usage: run.ts SEED. One normal world up to tick 400,000 whose population is kept every time its age doubles; then
 * each one competes against the previous, the last against the first, and one against itself. Skips it if done.
 */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { contest } from '../contest.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/045');
const target = `${out}/${seed}.json`;
const AGES = [25_000, 50_000, 100_000, 200_000, 400_000];

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const world = stockedWorld(config, seed);
  const kept: Genome[][] = [];
  const ages = AGES.map((age) => {
    while (world.tick < age && world.organisms().length > 0) world.step();
    const genomes = world.organisms().map((o) => o.genome.slice());
    kept.push(genomes);
    return { age, living: genomes.length, length: genomes.reduce((sum, g) => sum + g.length, 0) / genomes.length };
  });
  let duels = null;
  if (kept.every((genomes) => genomes.length > 0)) {
    // Each duel is the mean of eight contests, the same eight seeds for all.
    const duel = (a: Genome[], b: Genome[]) => {
      const shares = Array.from({ length: 8 }, (_, i) => contest(config, seed * 10 + i, a, b, 1_000)).filter((s) => s !== null);
      return shares.length ? shares.reduce((sum, s) => sum + s, 0) / shares.length : null;
    };
    duels = {
      doublings: kept.slice(1).map((genomes, i) => duel(genomes, kept[i])),
      lastAgainstFirst: duel(kept[4], kept[0]),
      itself: duel(kept[3], kept[3]),
    };
  }
  writeFileSync(`${out}/${seed}-genomes.json`, JSON.stringify(kept.map((genomes) => genomes.map(toHex))));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, ages, duels }));
  renameSync(`${target}.tmp`, target);
}
