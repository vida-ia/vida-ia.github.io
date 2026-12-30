/** Usage: run.ts SEED [OUT]. An adapted population with one parent goes on with parasites that later disappear, or without any; then they compete in a healthy world, also where length is free. Skips it if done. */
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

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '113'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** The futures part here, once adapted to feasts. */
const START = CHANGE + 40_000;
const GONE = START + 20_000;
/** As long without parasites as with them. */
const LAST = GONE + 20_000;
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
/** The parasites of experiment 102. */
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000, learn: 0.1 };
const FIRST = 100;
/** Chance that a parasite comes from outside in a tick. */
const ARRIVAL = 0.05;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** After the common past come parasites that later disappear, or none. */
  const future = (sick: boolean) => {
    const own: SimConfig = { ...base };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    const fate = new Rng(seed + 2_000_000);
    const living = () => world.organisms().map((o) => o.genome.slice());
    let unadapted: Genome[] = [];
    let start: Genome[] = [];
    let middle: Genome[] = [];
    let parasites: Parasites | null = null;
    let killed = 0;
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === CHANGE) {
        Object.assign(own, FOOD.feasts);
        unadapted = living();
      }
      if (world.tick === START) {
        start = living();
        if (sick) parasites = new Parasites({ ...RULES, aligned: true }, Array.from({ length: FIRST }, () => start[fate.below(start.length)]), fate);
      }
      if (world.tick === GONE) {
        middle = living();
        parasites = null;
      }
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
      if (!parasites) continue;
      const now = world.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(own.width * own.height, (cell) => world.organismAt(cell)?.genome ?? null);
      world.clear((cell) => dead.has(cell));
      killed += dead.size;
    }
    return { unadapted, start, middle, last: living(), killed };
  };
  /** Share of a in a full world with feasts and accidents, without parasites or mutation, perhaps with length for free; null if it ends empty. */
  const contest = (a: Genome[], b: Genome[], s: number, free: boolean) => {
    const config = { ...withoutMutation(base), ...FOOD.feasts, founders: EACH * 2, ...(free ? { lengthCost: 0, upkeepStep: 256 } : {}) };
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
  const duel = (a: Genome[], b: Genome[], free = false) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let i = 0; i < REPEATS; i++) {
      const [there, back] = [contest(a, b, seed * 10 + i, free), contest(b, a, seed * 10 + i, free)];
      if (there === null || back === null) return null;
      total += (there + 1 - back) / 2;
    }
    return total / REPEATS;
  };
  const [sick, healthy] = [future(true), future(false)];
  const { start, unadapted } = sick;
  if (JSON.stringify(healthy.start) !== JSON.stringify(start)) throw new Error('the futures do not share their past');
  const each = <T>(measure: (genomes: Genome[]) => T) => ({
    start: measure(start), sick: measure(sick.middle), back: measure(sick.last), healthyThen: measure(healthy.middle), healthy: measure(healthy.last),
  });
  const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: each((g) => g.length), instructions: each((g) => mean(g.map((one) => one.length / 3))), kinds: each((g) => new Set(g.map((one) => one.join())).size),
    killed: sick.killed,
    duels: {
      control: duel(start, unadapted), sick: duel(sick.middle, healthy.middle), sickFree: duel(sick.middle, healthy.middle, true),
      backSick: duel(sick.last, sick.middle), backStart: duel(sick.last, start), back: duel(sick.last, healthy.last),
    },
  }));
  renameSync(`${target}.tmp`, target);
}
