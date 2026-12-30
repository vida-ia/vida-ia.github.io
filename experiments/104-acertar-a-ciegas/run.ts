/** Usage: run.ts SEED [OUT]. Two halves with the same adapted programs share a world; only one of them mixes. The keys of the parasites never change, mutate blindly like the programs of their hosts, or are learned from whom they kill. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { mutate } from '../../src/sim/mutation.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites } from '../102-parasitos/parasites.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '104'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** The population is adapted here, as in experiments 095 to 099. */
const START = CHANGE + 40_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 10_000;
const LOOKS = [2_000, 5_000, CONTEST];
const REPEATS = 2;
const FIRST = 100;
/** Chance that a parasite comes from outside in a tick, so that they can return. */
const ARRIVAL = 0.05;
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000 };
const LEARN = 0.1;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const own: SimConfig = { ...base };
  const world = stockedWorld(own, seed);
  const luck = new Rng(seed + 1_000_000);
  while (world.tick < START && world.organisms().length > 0) {
    if (world.tick === CHANGE) Object.assign(own, FOOD.feasts);
    world.step();
    if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
  }
  const start = world.organisms().map((o) => o.genome.slice());

  /**
   * The even founders mix every birth among their own, the odd ones never, and all of them mutate. The parasites keep
   * the keys of the start, change them blindly, or learn them from the hosts.
   */
  const contest = (kind: 'fixed' | 'blind' | 'learning', s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, mixRate: 1, mixAnywhere: 'side', mixOnly: 'even', founders: EACH * 2 };
    const same = pickGenomes(start, EACH, new Rng(s));
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => same[founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    /** The first keys come from what both halves share, so they favour neither. */
    const strangers = () => same[fate.below(EACH)];
    const rules = {
      fixed: { ...RULES, learn: 0 },
      /** Every key goes through the same mutation as a newborn host. */
      blind: { ...RULES, learn: 1, mutated: (key: Genome) => mutate(key, base, fate) },
      learning: { ...RULES, learn: LEARN },
    }[kind];
    const parasites = new Parasites(rules, Array.from({ length: FIRST }, strangers), fate);
    const looks: { mixers: number; living: number; parasites: number }[] = [];
    const killed = { mixers: 0, plain: 0 };
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      const living = arena.organisms();
      // Those that learn arrive knowing someone alive; the others, only someone from the start.
      if (living.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(kind === 'learning' ? living[fate.below(living.length)].genome : strangers());
      const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
      for (const cell of dead) killed[arena.organismAt(cell)!.founder % 2 === 0 ? 'mixers' : 'plain']++;
      if (dead.size > 0) arena.clear((cell) => dead.has(cell));
      if (LOOKS.includes(arena.tick)) {
        const left = arena.organisms();
        looks.push({ mixers: left.filter((o) => o.founder % 2 === 0).length, living: left.length, parasites: parasites.keys.length });
      }
    }
    return { looks, killed };
  };
  const contests = start.length === 0 ? null : Array.from({ length: REPEATS }, (_, i) => ({
    fixed: contest('fixed', seed * 10 + i), blind: contest('blind', seed * 10 + i), learning: contest('learning', seed * 10 + i),
  }));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: start.length, contests }));
  renameSync(`${target}.tmp`, target);
}
