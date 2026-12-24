/**
 * Usage: run.ts SEED. Repeats an `opened` world of 041, marks everybody with their side when the barrier is lifted
 * and follows whose descendants live in each zone; skips it if done.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { stockedWorld } from '../stocked.ts';
import { localAdvantage, sideBySide, transplant } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/042');
const target = `${out}/${seed}.json`;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const known = JSON.parse(readFileSync(path(`../../runs/041/${seed}-opened.json`), 'utf8'));
  const baseline = loadConfig(path('../baseline.json'));
  const config = { ...sideBySide(baseline, 'feasts'), crossing: 0.01 };
  const world = stockedWorld(config, seed);
  while (world.tick < 100_000) world.step();
  // Children inherit the founder number and nothing in the simulation reads it, so it can carry the side.
  for (const organism of world.organisms()) organism.founder = world.zoneOf(organism.cell);
  config.crossing = 1;
  const living = (zone: number) => world.organisms().filter((o) => world.zoneOf(o.cell) === zone);
  const census = () => ({
    tick: world.tick,
    // For each zone, west first: how many live there and how many of them descend from the west.
    zones: [0, 1].map((zone) => ({ living: living(zone).length, fromWest: living(zone).filter((o) => o.founder === 0).length })),
  });
  const history = [census()];
  while (world.tick < 200_000) {
    world.step();
    if (world.tick % 10_000 === 0) history.push(census());
  }
  const [west, east] = [0, 1].map((zone) => living(zone).map((o) => o.genome));
  const all = Array.from({ length: 6 }, (_, i) => transplant(baseline, seed * 10 + i, west, east, 5_000)).filter((r) => r !== null);
  const advantage = all.reduce((sum, r) => sum + localAdvantage(r), 0) / all.length;
  if (Math.abs(advantage - known.end.advantage) > 1e-9) throw new Error(`world ${seed} is not the recorded one`);
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, half: known.half.advantage, end: known.end.advantage, history }));
  renameSync(`${target}.tmp`, target);
}
