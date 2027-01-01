/** Usage: run.ts SEED [OUT]. Does mixing with the nearest one still protect less if parasites do not go far either? As in experiment 166, programs of an adapted population live with parasites that always leave twenty young, and all of them mix three births in ten, with any of the living or with the nearest one. Parasites fall anywhere each tick, or move one cell at most. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import type { Organism } from '../../src/sim/world.ts';
import { likeness } from '../../src/sim/mixing.ts';
import { Spreading } from '../144-cada-vez-peores/spreading.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '171'}`);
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
const CONTEST = 24_000;
/** At the end of each stretch of so many ticks it looks at the parasites and their hosts. */
const STRETCH = 8_000;
/** Births that everyone mixes, in tenths. */
const DOSE = 3;
/** Cells that a parasite moves at most in a tick, across and down; anywhere if null. Young appear where the host died. */
const REACHES = [null, 1];
/** Living ones compared with the nearest one and with any other at the end of each stretch. */
const SAMPLE = 200;
/** Young that all parasites always leave. */
const BROOD = 20;
const RULES = { fit: 0.5, death: 0.005, learn: 0.1, most: 20_000, change: 0 };
/** Parasites at first, and chance that one comes from outside in a tick. */
const FIRST = 100;
const ARRIVAL = 0.05;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};

/** Average likeness of some of the living with the nearest one, at random if several are as near, and with any other. */
const alikeness = (living: readonly Organism[], { width, height }: SimConfig, rng: Rng) => {
  if (living.length < 2) return { alikeNear: null, alikeAny: null };
  const steps = (from: number, to: number, size: number) => Math.min(Math.abs(from - to), size - Math.abs(from - to));
  let near = 0;
  let any = 0;
  for (let i = 0; i < SAMPLE; i++) {
    const one = living[rng.below(living.length)];
    const others = living.filter((o) => o !== one);
    const far = (o: Organism) => steps(one.cell % width, o.cell % width, width) + steps(Math.floor(one.cell / width), Math.floor(o.cell / width), height);
    const fewest = others.reduce((least, o) => Math.min(least, far(o)), Infinity);
    const nearest = others.filter((o) => far(o) === fewest);
    near += likeness(one.genome, nearest[rng.below(nearest.length)].genome);
    any += likeness(one.genome, others[rng.below(others.length)].genome);
  }
  return { alikeNear: near / SAMPLE, alikeAny: any / SAMPLE };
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
  /** At the end of each stretch: average length, hosts, parasites, and births and hosts killed so far. */
  const game = (start: Genome[], reach: number | null, near: boolean, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, mixRate: 1, mixAnywhere: near ? 'nearest' : true, keepLength: true, lengthCost: 0 };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    for (let founder = 0; founder < config.founders;) {
      const cell = arena.rng.below(arena.food.length);
      if (arena.organismAt(cell)) continue;
      arena.place(start[pick.below(start.length)], cell, config.founderEnergy, founder++).dose = DOSE;
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach, fixed: BROOD, width: config.width, height: config.height },
      Array.from({ length: FIRST }, () => ({ key: start[fate.below(start.length)], brood: BROOD, cell: fate.below(cells) })), fate);
    // Those that come from outside inherit like one of the living or, if there are none, like one of the last.
    let last = parasites.all;
    let killed = 0;
    const sample = new Rng(s + 4_000_000);
    const looks: { alikeNear: number | null; alikeAny: number | null; length: number | null; hosts: number; births: number; parasites: number; killed: number }[] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (parasites.all.length > 0) last = parasites.all;
      const hosts = arena.organisms();
      if (hosts.length > 0 && fate.chance(ARRIVAL)) {
        parasites.all.push({ key: hosts[fate.below(hosts.length)].genome, brood: last[fate.below(last.length)].brood, cell: fate.below(cells) });
      }
      const dead = parasites.step((cell) => arena.organismAt(cell)?.genome ?? null);
      killed += arena.clear((cell) => dead.has(cell));
      if (arena.tick % STRETCH !== 0) continue;
      const left = arena.organisms();
      const alike = alikeness(left, config, sample);
      looks.push({ ...alike, length: left.length > 0 ? left.reduce((sum, o) => sum + o.genome.length / 3, 0) / left.length : null, hosts: left.length, births: arena.totals.births, parasites: parasites.all.length, killed });
    }
    return looks;
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: start.length === 0 ? null : REACHES.flatMap((reach) => [false, true].map((near) => game(start, reach, near, seed * 10))) }));
  renameSync(`${target}.tmp`, target);
}
