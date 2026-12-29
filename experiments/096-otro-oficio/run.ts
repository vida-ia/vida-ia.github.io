/** Usage: run.ts SEED [OUT]. A population already adapted with one parent starts mixing; then it competes with what it was, both with one parent and with each side mixing among its own. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '096'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Mixing starts here, once adapted to feasts. */
const START = CHANGE + 40_000;
const LAST = START + 40_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 3_000;
/** Each duel is played this many times with each side in each place, so that equals tie exactly. */
const REPEATS = 2;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** How both sides breed in a duel. Mixing, every child has a partner from its own side, so the sides never share genes. */
const BREEDING = {
  alone: {},
  mixing: { mixRate: 1, mixAnywhere: 'side' },
} satisfies Record<string, Partial<SimConfig>>;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const own: SimConfig = { ...base };
  const world = stockedWorld(own, seed);
  const luck = new Rng(seed + 1_000_000);
  const living = () => world.organisms().map((o) => o.genome.slice());
  let unadapted: Genome[] = [];
  let start: Genome[] = [];
  while (world.tick < LAST && world.organisms().length > 0) {
    if (world.tick === CHANGE) {
      Object.assign(own, FOOD.feasts);
      unadapted = living();
    }
    if (world.tick === START) {
      Object.assign(own, { mixRate: 1, mixAnywhere: true });
      start = living();
    }
    world.step();
    if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
  }
  const last = living();
  /** Share of a in a full world with feasts and accidents, without mutation; null if it ends empty. */
  const contest = (a: Genome[], b: Genome[], breeding: Partial<SimConfig>, s: number) => {
    const config = { ...withoutMutation(base), ...FOOD.feasts, ...breeding, founders: EACH * 2 };
    const groups = [a, b].map((group) => pickGenomes(group, EACH, new Rng(s)));
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => groups[founder % 2][founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
    }
    const left = arena.organisms();
    return left.length ? left.filter((o) => o.founder % 2 === 0).length / left.length : null;
  };
  /** Mean share of a, with the sides changed half of the times; null if some world ends empty. */
  const duel = (a: Genome[], b: Genome[], breeding: Partial<SimConfig>) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let i = 0; i < REPEATS; i++) {
      const [there, back] = [contest(a, b, breeding, seed * 10 + i), contest(b, a, breeding, seed * 10 + i)];
      if (there === null || back === null) return null;
      total += (there + 1 - back) / 2;
    }
    return total / REPEATS;
  };
  /** Share of 200 programs, or all if fewer, that cannot breed. */
  const sterile = (genomes: Genome[]) => {
    const sample = genomes.length ? pickGenomes(genomes, Math.min(200, genomes.length), new Rng(seed)) : [];
    return sample.length ? sample.filter((g) => !canBreed(g, base)).length / sample.length : null;
  };
  const both = (a: Genome[], b: Genome[]) => ({ alone: duel(a, b, BREEDING.alone), mixing: duel(a, b, BREEDING.mixing) });
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: { start: start.length, last: last.length }, sterile: { start: sterile(start), last: sterile(last) },
    duels: { adapted: both(start, unadapted), mixed: both(last, start) },
  }));
  renameSync(`${target}.tmp`, target);
}
