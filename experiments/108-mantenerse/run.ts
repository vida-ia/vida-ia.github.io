/** Usage: run.ts SEED [OUT]. All mix at first in an adapted world, but now and then a child is born with the other habit, one parent, and passes it on. There are parasites that evolve or none. As a control, the habit is only a mark. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { stockedWorld } from '../stocked.ts';
import { Parasites } from '../102-parasitos/parasites.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '108'}`);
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
/** Chance that a child is born with the habit that its mother does not have. */
const SWITCH = 1 / 1_000;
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
   * An even founder number is the habit of mixing every birth with others that have it, or only a mark; an odd one, that of having
   * one parent. All start with an even one.
   */
  const contest = (kind: 'mix' | 'marked' | 'healthy', s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, ...(kind === 'marked' ? {} : { mixRate: 1, mixAnywhere: 'side', mixOnly: 'even' }), switchRate: SWITCH, founders: EACH * 2 };
    const same = pickGenomes(start, EACH, new Rng(s));
    const arena = new World(config, s, []);
    for (let i = 0; i < config.founders;) {
      const cell = arena.rng.below(arena.food.length);
      if (arena.organismAt(cell)) continue;
      arena.place(same[i >> 1], cell, config.founderEnergy, 2 * i);
      i++;
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const strangers = () => same[fate.below(EACH)];
    const parasites = new Parasites({ ...RULES, learn: LEARN }, kind === 'healthy' ? [] : Array.from({ length: FIRST }, strangers), fate);
    const looks: { mixers: number; living: number; parasites: number }[] = [];
    const killed = { mixers: 0, plain: 0 };
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (kind !== 'healthy') {
        const living = arena.organisms();
        if (living.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(living[fate.below(living.length)].genome);
        const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
        for (const cell of dead) killed[arena.organismAt(cell)!.founder % 2 === 0 ? 'mixers' : 'plain']++;
        if (dead.size > 0) arena.clear((cell) => dead.has(cell));
      }
      if (LOOKS.includes(arena.tick)) {
        const left = arena.organisms();
        looks.push({ mixers: left.filter((o) => o.founder % 2 === 0).length, living: left.length, parasites: parasites.keys.length });
      }
    }
    return { looks, killed };
  };
  const contests = start.length === 0 ? null : Array.from({ length: REPEATS }, (_, i) => ({
    mix: contest('mix', seed * 10 + i), marked: contest('marked', seed * 10 + i), healthy: contest('healthy', seed * 10 + i),
  }));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: start.length, contests }));
  renameSync(`${target}.tmp`, target);
}
