/** Usage: grow.ts SEED [OUT]. Two sisters with one parent evolve apart; keeps up to twelve fertile programs of each. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { toHex } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: grow.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '084'}`);
const target = `${out}/${seed}.json`;
/** Ticks of the common past and of the sisters apart. */
const PAST = 25_000;
const APART = 40_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
const PROGRAMS = 12;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000 };
  /** Advances a world to a tick, with accidents after the calm. */
  const advance = (world: World, luck: Rng, until: number, calm = 0) => {
    while (world.tick < until && world.organisms().length > 0) {
      world.step();
      if (world.tick > calm) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms().map((o) => o.genome.slice());
  };
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  const past = advance(stockedWorld(base, seed), new Rng(seed + 1_000_000), PAST, SETTLED);
  const sisters = [1, 2].map((i) => {
    const config = { ...base, founders: EACH };
    const world = new World(config, seeds(i), []);
    if (past.length) {
      const founders = pickGenomes(past, EACH, new Rng(seeds(i)));
      scatter(world, config, (founder) => founders[founder]);
    }
    const group = advance(world, new Rng(seeds(i) + 1_000_000), APART);
    const sample = group.length ? pickGenomes(group, Math.min(group.length, PROGRAMS * 5), new Rng(seeds(8) + i)) : [];
    return sample.filter((genome) => canBreed(genome, base)).slice(0, PROGRAMS).map(toHex);
  });
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, sisters }));
  renameSync(`${target}.tmp`, target);
}
