/** Runs one new world for 500,000 ticks. Usage: run.ts SEED. Finished worlds are skipped. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import { sample } from '../../src/sim/metrics.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/008');
const target = `${out}/${seed}.json`;
if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const world = stockedWorld(loadConfig(path('../baseline.json')), seed);
  const samples = [];
  while (world.tick < 500_000 && world.organisms().length > 0) {
    world.step();
    if (world.tick % 20_000 === 0) {
      const { founderCounts, ...row } = sample(world);
      samples.push(row);
    }
    if (world.tick % 100_000 === 0) writeOrganisms(`${out}/${seed}-${world.tick}.jsonl`, world);
  }
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, ticks: world.tick, population: world.organisms().length, samples }));
  renameSync(`${target}.tmp`, target);
}
