/** Usage: run.ts SEED [OUT]. The programs of an adapted population start four new worlds: with one parent or mixing every birth, with or without parasites; then counts how long they are and has them compete in a healthy world. Skips it if done. */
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
import { Parasites } from '../102-parasitos/parasites.ts';
import { reachable } from '../115-donde-no-miran/core.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '116'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Adapted to feasts by then. */
const START = CHANGE + 40_000;
/** Length of each of the four futures. */
const FUTURE = 20_000;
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
/** The parasites of experiment 112. */
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000, learn: 0.1, aligned: true };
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
  let unadapted: Genome[] = [];
  while (past.tick < START && past.organisms().length > 0) {
    if (past.tick === CHANGE) {
      Object.assign(own, FOOD.feasts);
      unadapted = living(past);
    }
    past.step();
    if (past.tick > SETTLED) past.clear(() => luck.chance(ACCIDENT));
  }
  const start = living(past);

  /** A new full world with the same adapted programs in the same places; all of them mutate. */
  const future = (mixes: boolean, sick: boolean) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, ...(mixes ? { mixRate: 1, mixAnywhere: true as const } : {}) };
    if (start.length === 0) return { last: [], killed: 0 };
    const founders = pickGenomes(start, EACH * 2, new Rng(seed + 3_000_000));
    const world = new World(config, seed + 4_000_000, []);
    scatter(world, config, (founder) => founders[founder]);
    const chance = new Rng(seed + 5_000_000);
    const fate = new Rng(seed + 2_000_000);
    const parasites = new Parasites(RULES, Array.from({ length: FIRST }, () => founders[fate.below(founders.length)]), fate);
    let killed = 0;
    while (world.tick < FUTURE && world.organisms().length > 0) {
      world.step();
      world.clear(() => chance.chance(ACCIDENT));
      if (!sick) continue;
      const now = world.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => world.organismAt(cell)?.genome ?? null);
      world.clear((cell) => dead.has(cell));
      killed += dead.size;
    }
    return { last: living(world), killed };
  };
  /** Share of a in a full healthy world with feasts and accidents, with one parent and without mutation; null if it ends empty. */
  const contest = (a: Genome[], b: Genome[], s: number) => {
    const config = { ...withoutMutation(base), ...FOOD.feasts, founders: EACH * 2 };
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
  const duel = (a: Genome[], b: Genome[]) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let i = 0; i < REPEATS; i++) {
      const [there, back] = [contest(a, b, seed * 10 + i), contest(b, a, seed * 10 + i)];
      if (there === null || back === null) return null;
      total += (there + 1 - back) / 2;
    }
    return total / REPEATS;
  };
  const futures = { alone: future(false, false), mixed: future(true, false), aloneSick: future(false, true), mixedSick: future(true, true) };
  const each = <T>(measure: (genomes: Genome[]) => T) => ({ start: measure(start), ...Object.fromEntries(Object.entries(futures).map(([name, f]) => [name, measure(f.last)])) });
  const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: each((g) => g.length), instructions: each((g) => mean(g.map((one) => one.length / 3))),
    reach: each((g) => mean(g.map((one) => reachable(one).size))), kinds: each((g) => new Set(g.map((one) => one.join())).size),
    killed: { aloneSick: futures.aloneSick.killed, mixedSick: futures.mixedSick.killed },
    duels: {
      control: duel(start, unadapted), alone: duel(futures.aloneSick.last, futures.alone.last), mixed: duel(futures.mixedSick.last, futures.mixed.last),
      sick: duel(futures.mixedSick.last, futures.aloneSick.last),
    },
  }));
  renameSync(`${target}.tmp`, target);
}
