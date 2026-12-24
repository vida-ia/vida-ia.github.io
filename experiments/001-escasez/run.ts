/** Runs one world. Usage: node experiments/001-escasez/run.ts baseline|scarce|small SEED */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import { ANCESTOR } from '../../src/sim/ancestor.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { sample } from '../../src/sim/metrics.ts';
import { World } from '../../src/sim/world.ts';

const ARMS: Record<string, Partial<SimConfig>> = {
  baseline: {},
  scarce: { packetsPerTick: 200 },
  small: { packetsPerTick: 200, height: 64 },
};
const TICKS = 100_000;
const FOOD_PER_CELL = 10;

const [arm, seedText] = process.argv.slice(2);
const seed = Number(seedText);
if (!Object.hasOwn(ARMS, arm) || !Number.isInteger(seed)) throw new Error('usage: run.ts baseline|scarce|small SEED');

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const out = path('../../runs/001');
const target = `${out}/${arm}-${seed}.json`;
if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = { ...loadConfig(path('../baseline.json')), ...ARMS[arm] };
  const world = new World(config, seed, []);
  while (world.totals.injected < FOOD_PER_CELL * world.food.length) world.dropPackets();
  for (let founder = 0; founder < config.founders;) {
    const cell = world.rng.below(world.food.length);
    if (!world.organismAt(cell)) world.place(ANCESTOR, cell, config.founderEnergy, founder++);
  }
  const samples = [];
  while (world.tick < TICKS && world.organisms().length > 0) {
    world.step();
    if (world.tick % 10_000 === 0) {
      const { founderCounts, ...row } = sample(world);
      samples.push(row);
    }
  }
  writeOrganisms(`${out}/${arm}-${seed}.jsonl`, world);
  // Rename last, so that an interrupted run never looks finished.
  writeFileSync(`${target}.tmp`, JSON.stringify({ arm, seed, ticks: world.tick, population: world.organisms().length, samples }));
  renameSync(`${target}.tmp`, target);
}
