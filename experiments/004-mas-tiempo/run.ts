/** Runs one world for 500,000 ticks. Usage: run.ts SEED. Finished worlds are skipped. */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import { sample } from '../../src/sim/metrics.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/004');
const target = `${out}/${seed}.json`;
if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const reference = JSON.parse(readFileSync(path(`../../runs/001/baseline-${seed}.json`), 'utf8')).samples;
  const world = stockedWorld(loadConfig(path('../baseline.json')), seed);
  const samples = [];
  while (world.tick < 500_000 && world.organisms().length > 0) {
    world.step();
    if (world.tick % 10_000 === 0) {
      const { founderCounts, ...row } = sample(world);
      samples.push(row);
      if (world.tick === 100_000) assert.deepEqual(samples, reference, 'must reproduce experiment 001');
    }
    if (world.tick % 50_000 === 0) writeOrganisms(`${out}/${seed}-${world.tick}.jsonl`, world);
  }
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, ticks: world.tick, population: world.organisms().length, samples }));
  renameSync(`${target}.tmp`, target);
}
