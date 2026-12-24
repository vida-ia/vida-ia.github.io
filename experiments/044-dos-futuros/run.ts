/**
 * Usage: run.ts SEED. A world with a barrier up to tick 100,000. If it is split by then, the barrier is lifted and the
 * same world is followed along two futures that differ only in their random numbers; skips it if done.
 */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { World } from '../../src/sim/world.ts';
import { stockedWorld } from '../stocked.ts';
import { localAdvantage, sideBySide, transplant } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/044');
const target = `${out}/${seed}.json`;
const HALF = 100_000;
const baseline = loadConfig(path('../baseline.json'));

const living = (world: World, zone: number) => world.organisms().filter((o) => world.zoneOf(o.cell) === zone);
/** Everything that competes when the barrier is lifted, to check that both futures start from the same world. */
const fingerprint = (world: World) => JSON.stringify(world.organisms().map((o) => [o.cell, o.energy, [...o.genome]]));

function trunk() {
  const config = { ...sideBySide(baseline, 'feasts'), crossing: 0.01 };
  const world = stockedWorld(config, seed);
  while (world.tick < HALF) world.step();
  return { config, world };
}

/** Lifts the barrier and follows how many of everybody alive descend from the west. */
function follow({ config, world }: ReturnType<typeof trunk>, extraDraws: number) {
  // Children inherit the founder number and nothing in the simulation reads it, so it can carry the side.
  for (const organism of world.organisms()) organism.founder = world.zoneOf(organism.cell);
  config.crossing = 1;
  for (let i = 0; i < extraDraws; i++) world.rng.nextU32();
  const census = () => {
    const everybody = world.organisms();
    return { tick: world.tick, living: everybody.length, fromWest: everybody.filter((o) => o.founder === 0).length };
  };
  const history = [census()];
  while (world.tick < 2 * HALF) {
    world.step();
    if (world.tick % 10_000 === 0) history.push(census());
  }
  return history;
}

function measure(world: World) {
  const [west, east] = [0, 1].map((zone) => living(world, zone).map((o) => o.genome));
  if (west.length === 0 || east.length === 0) return null;
  const runs = Array.from({ length: 6 }, (_, i) => transplant(baseline, seed * 10 + i, west, east, 5_000)).filter((r) => r !== null);
  if (runs.length === 0) return null;
  const mean = (f: (r: (typeof runs)[number]) => number) => runs.reduce((sum, r) => sum + f(r), 0) / runs.length;
  return { crumbs: mean((r) => r.crumbs), feasts: mean((r) => r.feasts), advantage: mean(localAdvantage) };
}

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const first = trunk();
  const half = measure(first.world);
  let futures = null;
  if (half && half.advantage >= 0.3) {
    const start = fingerprint(first.world);
    const a = follow(first, 0);
    const second = trunk();
    if (fingerprint(second.world) !== start) throw new Error(`world ${seed} does not repeat itself`);
    futures = [a, follow(second, 1)];
  }
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, half, futures }));
  renameSync(`${target}.tmp`, target);
}
