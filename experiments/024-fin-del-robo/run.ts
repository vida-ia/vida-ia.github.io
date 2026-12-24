/** Usage: run.ts SEED. Evolves the three kinds of world for one seed, skipping it if already done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import type { World } from '../../src/sim/world.ts';
import { REFLEX } from '../founders.ts';
import { reaction } from '../reaction.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/024');
const target = `${out}/${seed}.json`;
const SEEDS = Array.from({ length: 20 }, (_, i) => i);

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  // Bites are always measured at their normal size.
  const react = (world: World) => {
    const living = world.organisms();
    const size = Math.min(50, living.length);
    const measured = Array.from({ length: size }, (_, i) => living[Math.floor((i * living.length) / size)])
      .map((o) => reaction(config, o.genome, SEEDS)).filter((r) => r !== null);
    return measured.length === 0 ? null : measured.reduce((sum, r) => sum + r.saved, 0) / measured.length;
  };
  const evolve = (name: string, rules: SimConfig, founder: Genome) => {
    const world = stockedWorld(rules, seed, founder);
    while (world.tick < 2_000) world.step();
    const early = react(world);
    const marks = [{ eaten: 0, stolen: 0 }];
    while (world.tick < 50_000) {
      world.step();
      if (world.tick % 10_000 === 0) marks.push({ eaten: world.totals.eaten, stolen: world.totals.stolen });
    }
    writeOrganisms(`${out}/${seed}-${name}.jsonl`, world);
    return { population: world.organisms().length, marks, reaction: { early, late: react(world) } };
  };
  const result = {
    seed, skittish: evolve('skittish', config, REFLEX.skittish), frozen: evolve('frozen', config, REFLEX.frozen),
    skittishHarmless: evolve('skittish-harmless', { ...config, bite: 1 }, REFLEX.skittish),
  };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
