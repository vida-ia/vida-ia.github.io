/** Usage: run.ts SEED. Evolves a world of each reflex founder for one seed, skipping it if already done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { REFLEX } from '../founders.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/025');
const target = `${out}/${seed}.json`;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const evolve = (founder: Genome) => {
    const world = stockedWorld(config, seed, founder);
    const marks = [{ eaten: 0, stolen: 0 }];
    while (world.tick < 30_000) {
      world.step();
      if (world.tick % 5_000 === 0) marks.push({ eaten: world.totals.eaten, stolen: world.totals.stolen });
    }
    return { population: world.organisms().length, marks };
  };
  const result = { seed, skittish: evolve(REFLEX.skittish), frozen: evolve(REFLEX.frozen) };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
