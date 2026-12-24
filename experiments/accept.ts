/**
 * Acceptance checks of the v1 spec, one seed per process so that seeds can run in parallel.
 * Usage: node experiments/accept.ts viability|selection --seed N
 */
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadConfig } from '../src/io/files.ts';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { compete, pickGenomes } from '../src/sim/compete.ts';
import { withoutMutation } from '../src/sim/config.ts';
import { sample } from '../src/sim/metrics.ts';
import { Rng } from '../src/sim/rng.ts';
import { World } from '../src/sim/world.ts';

const config = loadConfig(fileURLToPath(new URL('./baseline.json', import.meta.url)));
const founders = Array(config.founders).fill(ANCESTOR);

function viability(seed: number) {
  const world = new World(withoutMutation(config), seed, founders);
  let peak = 0;
  while (world.tick < 20_000 && world.organisms().length > 0) {
    world.step();
    peak = Math.max(peak, world.organisms().length);
  }
  const population = world.organisms().length;
  return { pass: population > 0, ticks: world.tick, population, peak, cells: world.food.length };
}

function selection(seed: number) {
  const world = new World(config, seed, founders);
  while (world.tick < 100_000 && world.organisms().length > 0) world.step();
  const { population, meanGenomeLength, distinctGenomes, maxGeneration, eaten, stolen } = sample(world);
  const evolution = { ticks: world.tick, population, meanGenomeLength, distinctGenomes, maxGeneration, eaten, stolen };
  if (population === 0) return { pass: false, evolution };
  const picked = pickGenomes(world.organisms().map((o) => o.genome), 50, new Rng(seed));
  const { a: evolved, b: ancestor, ticks } = compete(config, seed, picked, Array(50).fill(ANCESTOR), 10_000);
  return { pass: evolved > (evolved + ancestor) / 2, evolved, ancestor, ticks, evolution };
}

const { positionals: [check], values } = parseArgs({ allowPositionals: true, options: { seed: { type: 'string' } } });
const seed = Number(values.seed);
if (!Number.isInteger(seed) || seed < 0 || (check !== 'viability' && check !== 'selection')) {
  throw new Error('usage: node experiments/accept.ts viability|selection --seed N');
}
const start = performance.now();
const result = check === 'viability' ? viability(seed) : selection(seed);
console.log(JSON.stringify({ check, seed, ...result, seconds: Math.round((performance.now() - start) / 1000) }));
