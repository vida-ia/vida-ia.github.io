/** Usage: run.ts SEED [OUT]. Two halves with the same adapted programs share a world with parasites that evolve. One mixes every birth and the other none, one of ten and none, or every birth and one of ten. Skips it if done. */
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

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '109'}`);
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
/** Share of the births that mix in those that do it now and then. */
const TENTH = 0.1;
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

  /** Chance that a birth mixes, always within the half, among the even founders and among the odd ones. All of them mutate. */
  const contest = (even: number, odd: number, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, mixRate: even, oddMixRate: odd, mixAnywhere: 'side', founders: EACH * 2 };
    const same = pickGenomes(start, EACH, new Rng(s));
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => same[founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    /** The first keys come from what both halves share, so they favour neither. */
    const strangers = () => same[fate.below(EACH)];
    const parasites = new Parasites({ ...RULES, learn: LEARN }, Array.from({ length: FIRST }, strangers), fate);
    const looks: { even: number; living: number; parasites: number }[] = [];
    const killed = { even: 0, odd: 0 };
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      const living = arena.organisms();
      if (living.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(living[fate.below(living.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
      for (const cell of dead) killed[arena.organismAt(cell)!.founder % 2 === 0 ? 'even' : 'odd']++;
      if (dead.size > 0) arena.clear((cell) => dead.has(cell));
      if (LOOKS.includes(arena.tick)) {
        const left = arena.organisms();
        looks.push({ even: left.filter((o) => o.founder % 2 === 0).length, living: left.length, parasites: parasites.keys.length });
      }
    }
    return { looks, killed };
  };
  const contests = start.length === 0 ? null : Array.from({ length: REPEATS }, (_, i) => ({
    allNone: contest(1, 0, seed * 10 + i), tenthNone: contest(TENTH, 0, seed * 10 + i), allTenth: contest(1, TENTH, seed * 10 + i),
  }));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: start.length, contests }));
  renameSync(`${target}.tmp`, target);
}
