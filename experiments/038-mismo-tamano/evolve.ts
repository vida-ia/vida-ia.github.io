/** Usage: evolve.ts SEED. Evolves a world of 128 x 128 with feasts on both sides and dumps it, skipping it if already done. */
import { existsSync, mkdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import { stockedWorld } from '../stocked.ts';
import { sideBySide } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: evolve.ts SEED');
const out = path('../../runs/038');
const target = `${out}/${seed}-feasts.jsonl`;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = sideBySide(loadConfig(path('../baseline.json')), 'feasts');
  const [, feasts] = config.zones!;
  const world = stockedWorld({ ...config, zones: [feasts, feasts] }, seed);
  while (world.tick < 100_000) world.step();
  writeOrganisms(`${target}.tmp`, world);
  renameSync(`${target}.tmp`, target);
}
