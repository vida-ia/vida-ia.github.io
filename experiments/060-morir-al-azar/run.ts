/** Usage: run.ts SEED. A new mixing population goes on with no extra deaths, few, or many, equal for everyone. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/060');
const target = `${out}/${seed}.json`;
const ONE_PARENT = 25_000;
const MIXED = 50_000;
const TOTAL = 1_200;
const AT = [0, 1_000, 3_000, 10_000, 30_000];
/** Chance of dying by accident in each tick. */
const DEATHS = { none: 0, few: 1 / 1_000, many: 1 / 100 };

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base = loadConfig(path('../baseline.json'));
  const known = new Map<string, boolean>();
  const fertile = (genome: Genome) => {
    const key = toHex(genome);
    let answer = known.get(key);
    if (answer === undefined) known.set(key, answer = canBreed(genome, base));
    return answer;
  };
  // The population is made as in 058, with new seeds.
  const own = { ...base, mixRate: 0, mixAnywhere: 'breeders' as const };
  const first = stockedWorld(own, seed);
  while (first.tick < MIXED && first.organisms().length > 0) {
    if (first.tick === ONE_PARENT) own.mixRate = 1;
    first.step();
  }
  const working = first.organisms().map((o) => o.genome).filter(fertile);
  const config = { ...withoutMutation(base), founders: TOTAL, mixRate: 1, mixAnywhere: true as const };
  const founders = working.length ? pickGenomes(working, TOTAL, new Rng(seed)) : [];
  const follow = (chance: number) => {
    const world = new World(config, seed, []);
    scatter(world, config, (founder) => founders[founder]);
    // Accidents have their own draws, so the world without them is the same as in 058.
    const luck = new Rng(seed + 1_000_000);
    let accidents = 0;
    return AT.map((tick) => {
      while (world.tick < tick && world.organisms().length > 0) {
        world.step();
        if (chance > 0) accidents += world.clear(() => luck.chance(chance));
      }
      const living = world.organisms();
      return { living: living.length, sterile: living.filter((o) => !fertile(o.genome)).length, births: world.totals.births, accidents };
    });
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, at: AT, working: working.length,
    ...(working.length ? { none: follow(DEATHS.none), few: follow(DEATHS.few), many: follow(DEATHS.many) } : {}),
  }));
  renameSync(`${target}.tmp`, target);
}
