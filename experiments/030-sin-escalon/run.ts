/** Usage: run.ts SEED. Evolves a world where genome length is really free, upkeep included, and measures its reaction to bites, skipping it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import { FOUNDERS } from '../founders.ts';
import { reaction } from '../reaction.ts';
import { median } from '../stats.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/030');
const target = `${out}/${seed}.json`;
const SAMPLE = 100;
const SEEDS = Array.from({ length: 40 }, (_, i) => i);

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = { ...loadConfig(path('../baseline.json')), reproduceBaseCost: 25, lengthCost: 0, upkeepStep: 256 };
  const world = stockedWorld(config, seed, FOUNDERS.armed);
  while (world.tick < 100_000) world.step();
  writeOrganisms(`${out}/${seed}.jsonl`, world);
  const genomes = world.organisms().map((o) => o.genome);
  const size = Math.min(SAMPLE, genomes.length);
  const measured = Array.from({ length: size }, (_, i) => genomes[Math.floor((i * genomes.length) / size)])
    .map((genome) => reaction(config, genome, SEEDS)).filter((r) => r !== null);
  const mean = (key: 'saved' | 'calm') => measured.reduce((sum, r) => sum + r[key], 0) / measured.length;
  const { eaten, stolen } = world.totals;
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, population: genomes.length, theft: stolen / (eaten + stolen), length: median(genomes.map((g) => g.length / 3)),
    long: genomes.filter((g) => g.length / 3 > 32).length / genomes.length,
    measured: measured.length, saved: mean('saved'), calm: mean('calm'),
  }));
  renameSync(`${target}.tmp`, target);
}
