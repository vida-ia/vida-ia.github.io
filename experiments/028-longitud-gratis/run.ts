/** Usage: run.ts SEED. Runs every contrast for one seed, with and without useful theft, skipping it if already done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { stockedWorld } from '../stocked.ts';
import { CONTRASTS, PROGRAMS } from './programs.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/028');
const target = `${out}/${seed}.json`;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  // Everybody pays what the armed founder pays under the usual rules.
  const config = { ...withoutMutation(loadConfig(path('../baseline.json'))), reproduceBaseCost: 25, lengthCost: 0 };
  const compete = (bite: number) => CONTRASTS.map(([a, b]) => {
    const isFirst = (founder: number) => (founder + seed) % 2 === 0;
    const world = stockedWorld({ ...config, bite }, seed, (founder) => PROGRAMS[isFirst(founder) ? a : b]);
    while (world.tick < 5_000) world.step();
    const first = world.organisms().filter((o) => isFirst(o.founder)).length;
    return { a, b, first, second: world.organisms().length - first };
  });
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, theft: compete(config.bite), harmless: compete(1) }));
  renameSync(`${target}.tmp`, target);
}
