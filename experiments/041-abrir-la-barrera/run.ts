/**
 * Usage: run.ts SEED opened|open|closed. A world with both kinds of food up to tick 200,000: with a barrier that is
 * lifted half way, without it from the start, or with it to the end. Transplants at the end; skips it if done.
 */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { stockedWorld } from '../stocked.ts';
import { localAdvantage, sideBySide, transplant } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
const history = process.argv[3];
if (!Number.isInteger(seed) || !['opened', 'open', 'closed'].includes(history)) throw new Error('usage: run.ts SEED opened|open|closed');
const out = path('../../runs/041');
const target = `${out}/${seed}-${history}.json`;
const HALF = 100_000;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const baseline = loadConfig(path('../baseline.json'));
  // The world reads its configuration on every step, so changing it here lifts the barrier.
  const config = { ...sideBySide(baseline, 'feasts'), crossing: history === 'open' ? 1 : 0.01 };
  const world = stockedWorld(config, seed);
  const measure = () => {
    const from = (zone: number) => world.organisms().filter((o) => world.zoneOf(o.cell) === zone).map((o) => o.genome);
    const [west, east] = [from(0), from(1)];
    if (west.length === 0 || east.length === 0) return null;
    const runs = Array.from({ length: 6 }, (_, i) => transplant(baseline, seed * 10 + i, west, east, 5_000)).filter((r) => r !== null);
    if (runs.length === 0) return null;
    const mean = (f: (r: (typeof runs)[number]) => number) => runs.reduce((sum, r) => sum + f(r), 0) / runs.length;
    return { crumbs: mean((r) => r.crumbs), feasts: mean((r) => r.feasts), advantage: mean(localAdvantage) };
  };
  while (world.tick < HALF) world.step();
  const half = measure();
  if (history === 'opened') config.crossing = 1;
  while (world.tick < 2 * HALF) world.step();
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, history, half, end: measure() }));
  renameSync(`${target}.tmp`, target);
}
