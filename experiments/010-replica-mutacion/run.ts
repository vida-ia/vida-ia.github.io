/** Runs one new world for 200,000 ticks. Usage: run.ts MUTATION_FACTOR SEED. Finished worlds are skipped. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import { sample } from '../../src/sim/metrics.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const [factor, seed] = process.argv.slice(2).map(Number);
if (![1, 4].includes(factor) || !Number.isInteger(seed)) throw new Error('usage: run.ts 1|4 SEED');
const out = path('../../runs/010');
const target = `${out}/${seed}.json`;
if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base = loadConfig(path('../baseline.json'));
  const world = stockedWorld({
    ...base,
    byteMutationRate: factor * base.byteMutationRate, insertRate: factor * base.insertRate,
    deleteRate: factor * base.deleteRate, duplicateRate: factor * base.duplicateRate,
  }, seed);
  const samples = [];
  while (world.tick < 200_000 && world.organisms().length > 0) {
    world.step();
    if (world.tick % 20_000 === 0) {
      const { founderCounts, ...row } = sample(world);
      samples.push(row);
    }
  }
  writeOrganisms(`${out}/${seed}.jsonl`, world);
  writeFileSync(`${target}.tmp`, JSON.stringify({ factor, seed, ticks: world.tick, population: world.organisms().length, samples }));
  renameSync(`${target}.tmp`, target);
}
