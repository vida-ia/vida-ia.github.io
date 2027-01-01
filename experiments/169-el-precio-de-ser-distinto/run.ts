/** Usage: run.ts SEED [OUT]. Do the young of very different parents breed less? Programs of an adapted population, without parasites, mix three births in ten with one of three met anywhere. Two identical halves share the world: one keeps the first one, and the other the least alike in one kind of game and the most alike in the other. It follows all the young born at the start and counts how many have young of their own. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '169'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Adapted to feasts by then. */
const START = CHANGE + 40_000;
/** With this step no program pays more than the least. */
const NO_STEP = 256;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 4_000;
/** It follows those born until this tick, until the end. */
const BORN = 1_000;
/** Births that everyone mixes, in tenths. */
const DOSE = 3;
/** Living ones they meet. */
const AMONG = 3;
/** Games of each kind. */
const GAMES = 2;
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
  /** Young born and those that had young, in the half that chooses and in the one that keeps the first one, mixed or not. */
  const game = (start: Genome[], keeps: 'unlike' | 'like', s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, mixRate: 1, mixAnywhere: true, mixAmong: AMONG, mixKeeps: [keeps, 'first'], keepLength: true, lengthCost: 0 };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    // Each program starts once in each half.
    let genome = start[0];
    for (let founder = 0; founder < config.founders;) {
      const cell = arena.rng.below(arena.food.length);
      if (arena.organismAt(cell)) continue;
      if (founder % 2 === 0) genome = start[pick.below(start.length)];
      arena.place(genome, cell, config.founderEnergy, founder++).dose = DOSE;
    }
    const chance = new Rng(s + 1_000_000);
    /** The young it follows, by whether they chose and whether the birth was mixed, and whether they had young. */
    const young = new Map<number, { chose: boolean; mixed: boolean; bred: boolean }>();
    const mothers = new Set<number>();
    arena.observer = { ate: () => {}, attacked: () => {}, mixed: (parent) => mothers.add(parent.id) };
    let latest = Math.max(...arena.organisms().map((o) => o.id));
    while (arena.tick < CONTEST) {
      mothers.clear();
      arena.step();
      const before = latest;
      for (const o of arena.organisms()) {
        if (o.id <= before) continue;
        latest = Math.max(latest, o.id);
        const mother = young.get(o.parentId ?? -1);
        if (mother) mother.bred = true;
        if (arena.tick <= BORN) young.set(o.id, { chose: o.founder % 2 === 0, mixed: mothers.has(o.parentId ?? -1), bred: false });
      }
      arena.clear(() => chance.chance(ACCIDENT));
    }
    const count = (chose: boolean, mixed: boolean) => {
      const all = [...young.values()].filter((y) => y.chose === chose && y.mixed === mixed);
      return { born: all.length, bred: all.filter((y) => y.bred).length };
    };
    return { chose: { mixed: count(true, true), plain: count(true, false) }, first: { mixed: count(false, true), plain: count(false, false) } };
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: start.length === 0 ? null : { unlike: Array.from({ length: GAMES }, (_, i) => game(start, 'unlike', seed * 10 + i)), like: Array.from({ length: GAMES }, (_, i) => game(start, 'like', seed * 10 + i)) } }));
  renameSync(`${target}.tmp`, target);
}
