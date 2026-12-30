/** Usage: run.ts SEED [OUT]. An adapted population with one parent lives with parasites. Now and then a child is born with the habit of mixing, and passes it on: from the first day, only once programs had time to grow, or as late but without letting them grow before. As a control, the habit is only a mark. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '119'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** The population is adapted here. */
const START = CHANGE + 40_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
/** Time with parasites before the habit can appear, if it comes late. */
const WAIT = 10_000;
/** Time that the habit has since it can appear. */
const CHANCE = 10_000;
const LOOKS = [0, 2_000, 5_000, CHANCE];
const REPEATS = 2;
const FIRST = 100;
/** Chance that a child is born with the habit that its mother does not have. */
const SWITCH = 1 / 1_000;
/** Chance that a parasite comes from outside in a tick, so that they can return. */
const ARRIVAL = 0.05;
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000, learn: 0.1, aligned: true };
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
   * one parent. All start with an odd one.
   */
  const contest = (kind: 'early' | 'late' | 'held' | 'marked', s: number) => {
    const wait = kind === 'late' || kind === 'held' ? WAIT : 0;
    const config: SimConfig = { ...base, ...FOOD.feasts, ...(kind === 'marked' ? {} : { mixRate: 1, mixAnywhere: 'side', mixOnly: 'even' }), founders: EACH * 2 };
    // While they are held, instructions change but are not added or lost.
    if (kind === 'held') Object.assign(config, { insertRate: 0, deleteRate: 0, duplicateRate: 0 });
    const same = pickGenomes(start, EACH, new Rng(s));
    const arena = new World(config, s, []);
    for (let i = 0; i < config.founders;) {
      const cell = arena.rng.below(arena.food.length);
      if (arena.organismAt(cell)) continue;
      arena.place(same[i >> 1], cell, config.founderEnergy, 2 * i + 1);
      i++;
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites(RULES, Array.from({ length: FIRST }, () => same[fate.below(EACH)]), fate);
    const looks: { mixers: number; living: number; length: number | null }[] = [];
    let killed = 0;
    const look = () => {
      const left = arena.organisms();
      looks.push({ mixers: left.filter((o) => o.founder % 2 === 0).length, living: left.length, length: left.length ? left.reduce((t, o) => t + o.genome.length / 3, 0) / left.length : null });
    };
    while (arena.tick < wait + CHANCE && arena.organisms().length > 0) {
      if (arena.tick === wait) {
        const { insertRate, deleteRate, duplicateRate } = base;
        Object.assign(config, { switchRate: SWITCH, insertRate, deleteRate, duplicateRate });
        look();
      }
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      const living = arena.organisms();
      if (living.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(living[fate.below(living.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
      if (dead.size > 0) arena.clear((cell) => dead.has(cell));
      killed += dead.size;
      if (arena.tick > wait && LOOKS.includes(arena.tick - wait)) look();
    }
    return { looks, killed };
  };
  const contests = start.length === 0 ? null : Array.from({ length: REPEATS }, (_, i) => ({
    early: contest('early', seed * 10 + i), late: contest('late', seed * 10 + i), held: contest('held', seed * 10 + i), marked: contest('marked', seed * 10 + i),
  }));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: start.length, contests }));
  renameSync(`${target}.tmp`, target);
}
