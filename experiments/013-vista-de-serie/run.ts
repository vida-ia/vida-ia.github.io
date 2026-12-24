/** Runs one world for 100,000 ticks. Usage: run.ts sighted|plain SEED. Finished worlds are skipped. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import { sample } from '../../src/sim/metrics.ts';
import { FOUNDERS } from '../founders.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const [arm, seedText] = process.argv.slice(2);
const seed = Number(seedText);
if ((arm !== 'sighted' && arm !== 'plain') || !Number.isInteger(seed)) throw new Error('usage: run.ts sighted|plain SEED');
const out = path('../../runs/013');
const target = `${out}/${seed}.json`;
if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const world = stockedWorld(loadConfig(path('../baseline.json')), seed, FOUNDERS[arm]);
  const samples = [];
  while (world.tick < 100_000 && world.organisms().length > 0) {
    world.step();
    if (world.tick % 20_000 === 0) {
      const { founderCounts, ...row } = sample(world);
      samples.push(row);
    }
  }
  writeOrganisms(`${out}/${seed}.jsonl`, world);
  writeFileSync(`${target}.tmp`, JSON.stringify({ arm, seed, ticks: world.tick, population: world.organisms().length, samples }));
  renameSync(`${target}.tmp`, target);
}
