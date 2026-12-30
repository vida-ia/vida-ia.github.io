/** Usage: run.ts SEED [OUT]. Gives the programs of an adapted population filler that never runs, and has them compete with those without it, with one parent and mixing every birth, with and without parasites. Skips it if done. */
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
import { padded } from '../114-relleno-que-protege/filler.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '117'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Adapted to feasts by then. */
const START = CHANGE + 40_000;
/** Instructions of filler, besides the jump over them. */
const PAD = 12;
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
  const own: SimConfig = { ...base };
  const world = stockedWorld(own, seed);
  const luck = new Rng(seed + 1_000_000);
  const living = () => world.organisms().map((o) => o.genome.slice());
  let unadapted: Genome[] = [];
  while (world.tick < START && world.organisms().length > 0) {
    if (world.tick === CHANGE) {
      Object.assign(own, FOOD.feasts);
      unadapted = living();
    }
    world.step();
    if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
  }
  const start = living();
  /** Share of a in a full world with feasts and accidents, either healthy and without mutation, perhaps with length for free, or with parasites that know both sides and with mutation; each side may mix every birth, only with its own; null if it ends empty. */
  const contest = (a: Genome[], b: Genome[], s: number, sick: boolean, free = false, mixes = false) => {
    const config = { ...(sick ? base : withoutMutation(base)), ...FOOD.feasts, founders: EACH * 2, ...(mixes ? { mixRate: 1, mixAnywhere: 'side' as const } : {}), ...(free ? { lengthCost: 0, upkeepStep: 256 } : {}) };
    const groups = [a, b].map((group) => pickGenomes(group, EACH, new Rng(s)));
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => groups[founder % 2][founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites({ ...RULES, aligned: true }, Array.from({ length: FIRST }, (_, i) => groups[i % 2][fate.below(EACH)]), fate);
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (!sick) continue;
      const now = arena.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
      arena.clear((cell) => dead.has(cell));
    }
    const left = arena.organisms();
    return left.length ? left.filter((o) => o.founder % 2 === 0).length / left.length : null;
  };
  /** Mean share of a, with the sides changed half of the times; null if some world ends empty. */
  const duel = (a: Genome[], b: Genome[], sick = false, free = false, mixes = false) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let i = 0; i < REPEATS; i++) {
      const [there, back] = [contest(a, b, seed * 10 + i, sick, free, mixes), contest(b, a, seed * 10 + i, sick, free, mixes)];
      if (there === null || back === null) return null;
      total += (there + 1 - back) / 2;
    }
    return total / REPEATS;
  };
  const rng = new Rng(seed + 3_000_000);
  const filler = () => Uint8Array.from({ length: PAD * 3 }, () => rng.below(256));
  const common = filler();
  const same = start.map((g) => padded(g, common));
  const varied = start.map((g) => padded(g, filler()));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: start.length,
    duels: {
      control: duel(start, unadapted), neutral: duel(varied, start, false, true, true), price: duel(varied, start, false, false, true),
      variedStart: duel(varied, start, true), variedStartMixing: duel(varied, start, true, false, true),
      variedSame: duel(varied, same, true), variedSameMixing: duel(varied, same, true, false, true),
    },
  }));
  renameSync(`${target}.tmp`, target);
}
