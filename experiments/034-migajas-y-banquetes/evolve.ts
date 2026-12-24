/** Usage: evolve.ts SEED crumbs|feasts. Evolves one isolated world and dumps it, skipping it if already done. */
import { existsSync, mkdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import { stockedWorld } from '../stocked.ts';
import { places } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
const place = process.argv[3];
if (!Number.isInteger(seed) || (place !== 'crumbs' && place !== 'feasts')) throw new Error('usage: evolve.ts SEED crumbs|feasts');
const out = path('../../runs/034');
const target = `${out}/${seed}-${place}.jsonl`;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const world = stockedWorld(places(loadConfig(path('../baseline.json')))[place], seed);
  while (world.tick < 100_000) world.step();
  writeOrganisms(`${target}.tmp`, world);
  renameSync(`${target}.tmp`, target);
}
