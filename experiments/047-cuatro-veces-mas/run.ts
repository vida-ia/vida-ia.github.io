/**
 * Usage: run.ts SEED. One normal world up to tick 1,600,000 whose population is kept every time its age doubles; then
 * they compete in a full world, and two of them also in an empty one as in 045. Skips it if done.
 */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { contest, crowdedContest } from '../contest.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/047');
const target = `${out}/${seed}.json`;
/** Only for a quick check that the program works; the experiment uses 25,000. */
const FIRST = Number(process.env.FIRST ?? 25_000);
const AGES = Array.from({ length: 7 }, (_, i) => FIRST * 2 ** i);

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
    const mean = (count: number, once: (seed: number) => number | null) => {
      const shares = Array.from({ length: count }, (_, i) => once(seed * 10 + i)).filter((s) => s !== null);
      return shares.length ? shares.reduce((sum, s) => sum + s, 0) / shares.length : null;
    };
    const full = (a: Genome[], b: Genome[]) => mean(4, (s) => crowdedContest(config, s, a, b, { each: 600, ticks: 3_000 }));
    duels = {
      doublings: kept.slice(1).map((genomes, i) => full(genomes, kept[i])),
      twoDoublings: full(kept[6], kept[4]),
      itself: full(kept[5], kept[5]),
      laterAgainstFirst: { full: full(kept[4], kept[0]), empty: mean(8, (s) => contest(config, s, kept[4], kept[0], 1_000)) },
    };
  }
  writeFileSync(`${out}/${seed}-genomes.json`, JSON.stringify(kept.map((genomes) => genomes.map(toHex))));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, ages, duels }));
  renameSync(`${target}.tmp`, target);
}
