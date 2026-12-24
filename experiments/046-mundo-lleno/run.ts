/** Usage: run.ts SEED. The duels of 045 between the same kept populations, but in a full world; skips it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { crowdedContest } from '../contest.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/046');
const target = `${out}/${seed}.json`;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const kept: Genome[][] = JSON.parse(readFileSync(path(`../../runs/045/${seed}-genomes.json`), 'utf8'))
    .map((genomes: string[]) => genomes.map(fromHex));
  const duel = (world: SimConfig, a: Genome[], b: Genome[]) => {
    const shares = Array.from({ length: 4 }, (_, i) => crowdedContest(world, seed * 10 + i, a, b, { each: 600, ticks: 3_000 }))
      .filter((s) => s !== null);
    return shares.length ? shares.reduce((sum, s) => sum + s, 0) / shares.length : null;
  };
  const duels = {
    doublings: kept.slice(1).map((genomes, i) => duel(config, genomes, kept[i])),
    lastAgainstFirst: duel(config, kept[4], kept[0]),
    itself: duel(config, kept[3], kept[3]),
    lastAgainstFirstWithoutMutation: duel(withoutMutation(config), kept[4], kept[0]),
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, duels }));
  renameSync(`${target}.tmp`, target);
}
