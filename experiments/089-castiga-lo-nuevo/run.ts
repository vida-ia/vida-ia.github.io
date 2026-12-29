/** Usage: run.ts SEED [OUT]. A mark that does nothing is written in some founders, few or half, without mutation, and its share is followed with one parent, mixing with anyone or mixing with the most alike of thirty. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '089'}`);
const target = `${out}/${seed}.json`;
const PAST = 25_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const FOUNDERS = 1_200;
/** One of every so many founders carries the mark. */
const STARTS = { rare: 20, common: 2 };
const REPEATS = 8;
const LOOKS = [500, 1_000, 2_000];
const ARMS: Record<string, Partial<SimConfig>> = {
  plain: {},
  blind: { mixRate: 1, mixAnywhere: true },
  choosy: { mixRate: 1, mixAnywhere: true, mixAmong: 30 },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000 };
  const world = stockedWorld(base, seed);
  const luck = new Rng(seed + 1_000_000);
  while (world.tick < PAST && world.organisms().length > 0) {
    world.step();
    if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
  }
  const past = world.organisms().map((o) => o.genome.slice());
  const shortest = past.reduce((least, g) => Math.min(least, g.length / 3), Infinity);
  /** Share of the living that carry the mark at each look. */
  const release = (every: number, mixing: Partial<SimConfig>, repeat: number) => {
    const s = (seed * 10 + repeat) * 10;
    const rng = new Rng(s);
    // The operation of an instruction only depends on its lowest four bits, so the fifth changes nothing but the likeness.
    const at = rng.below(shortest) * 3;
    const written = (genome: Genome, marked: boolean) => {
      const copy = genome.slice();
      copy[at] = (copy[at] % 16) + (marked ? 16 : 0);
      return copy;
    };
    const config = { ...withoutMutation(base), ...mixing, founders: FOUNDERS };
    const founders = pickGenomes(past, FOUNDERS, rng);
    const small = new World(config, s, []);
    scatter(small, config, (founder) => written(founders[founder], founder % every === 0));
    const chance = new Rng(s + 1_000_000);
    return LOOKS.map((until) => {
      while (small.tick < until && small.organisms().length > 0) {
        small.step();
        small.clear(() => chance.chance(ACCIDENT));
      }
      const living = small.organisms();
      return living.length ? living.filter((o) => o.genome[at] >= 16).length / living.length : null;
    });
  };
  const shares = Object.fromEntries(Object.entries(STARTS).map(([start, every]) => [start, Object.fromEntries(
    Object.entries(ARMS).map(([name, mixing]) => [name, past.length ? Array.from({ length: REPEATS }, (_, repeat) => release(every, mixing, repeat)) : null]),
  )]));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, past: past.length, shares }));
  renameSync(`${target}.tmp`, target);
}
