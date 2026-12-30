/** Usage: run.ts SEED [OUT]. The programs of an adapted population live for long with aggressive parasites, without the step in the cost of living; having young costs more to longer programs, as always, or the same to all. Follows how long they are. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites } from '../102-parasitos/parasites.ts';
import { reachable } from '../115-donde-no-miran/core.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '124'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Adapted to feasts by then. */
const START = CHANGE + 40_000;
/** Length of each of the four futures. */
const FUTURE = 50_000;
/** Ticks between looks. */
const EVERY = 5_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** The parasites of experiment 112. */
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000, learn: 0.1, aligned: true };
/** With this step no program pays more than the least. */
const NO_STEP = 256;
const FIRST = 100;
/** Chance that a parasite comes from outside in a tick. */
const ARRIVAL = 0.05;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const living = (world: World) => world.organisms().map((o) => o.genome.slice());

  const own: SimConfig = { ...base };
  const past = stockedWorld(own, seed);
  const luck = new Rng(seed + 1_000_000);
  while (past.tick < START && past.organisms().length > 0) {
    if (past.tick === CHANGE) Object.assign(own, FOOD.feasts);
    past.step();
    if (past.tick > SETTLED) past.clear(() => luck.chance(ACCIDENT));
  }
  const start = living(past);

  /** A new full world with the same adapted programs in the same places; all of them mutate. */
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const future = (free: boolean) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, ...(free ? { lengthCost: 0 } : {}) };
    if (start.length === 0) return null;
    const founders = pickGenomes(start, EACH * 2, new Rng(seed + 3_000_000));
    const world = new World(config, seed + 4_000_000, []);
    scatter(world, config, (founder) => founders[founder]);
    const chance = new Rng(seed + 5_000_000);
    const fate = new Rng(seed + 2_000_000);
    const parasites = new Parasites(RULES, Array.from({ length: FIRST }, () => founders[fate.below(founders.length)]), fate);
    let killed = 0;
    const looks: { living: number; length: number; reach: number; killed: number; parasites: number }[] = [];
    const look = () => {
      const now = living(world);
      if (now.length > 0) looks.push({ living: now.length, length: mean(now.map((g) => g.length / 3)), reach: mean(now.map((g) => reachable(g).size)), killed, parasites: parasites.keys.length });
    };
    look();
    while (world.tick < FUTURE && world.organisms().length > 0) {
      world.step();
      world.clear(() => chance.chance(ACCIDENT));
      const now = world.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => world.organismAt(cell)?.genome ?? null);
      world.clear((cell) => dead.has(cell));
      killed += dead.size;
      if (world.tick % EVERY === 0) look();
    }
    return looks;
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: start.length, paid: future(false), free: future(true) }));
  renameSync(`${target}.tmp`, target);
}
