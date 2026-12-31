/** Usage: run.ts SEED [OUT]. Is it length itself that makes mixing break less? The programs of an adapted population compete as they are and again with filler that never runs after them; next to them, those of a population that grew without paying for length. Without parasites and with length free for all, half of each population always mixes with anyone and the other half, with the same programs, breeds alone. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { padded } from '../114-relleno-que-protege/filler.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '141'}`);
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
const CONTEST = 3_000;
/** Ticks of a contest when it counts how many are left of each half. */
const LOOKS = [250, 500, 1_000, CONTEST];
/** Instructions of filler that never run. */
const FILLER = 120;
const REPEATS = 4;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** Programs alive once adapted to feasts, when each instruction adds so much to the price of reproducing. */
  const adapted = (lengthCost: number) => {
    const own: SimConfig = { ...base, lengthCost, ...(lengthCost ? {} : { upkeepStep: NO_STEP }) };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    while (world.tick < START && world.organisms().length > 0) {
      if (world.tick === CHANGE) Object.assign(own, FOOD.feasts);
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms().map((o) => o.genome.slice());
  };
  /** Living of the half that mixes and of the other at each look. */
  const contest = (start: Genome[], s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, lengthCost: 0, upkeepStep: NO_STEP, mixRate: 1, mixAnywhere: true, mixOnly: 'even' };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    const founders = Array.from({ length: EACH }, () => start[pick.below(start.length)]);
    scatter(arena, config, (founder) => founders[founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const looks: [number, number][] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (!LOOKS.includes(arena.tick)) continue;
      const left = arena.organisms();
      const mixers = left.filter((o) => o.founder % 2 === 0).length;
      looks.push([mixers, left.length - mixers]);
    }
    return looks;
  };
  const all = (start: Genome[]) => ({
    length: start.map((g) => g.length / 3).sort((a, b) => a - b)[start.length >> 1],
    looks: Array.from({ length: REPEATS }, (_, i) => contest(start, seed * 10 + i)),
  });
  const short = adapted(1);
  const long = adapted(0);
  const random = new Rng(seed + 4_000_000);
  const filler = () => Uint8Array.from({ length: FILLER * 3 }, () => random.below(256));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: short.length && long.length ? { short: all(short), padded: all(short.map((g) => padded(g, filler()))), long: all(long) } : null }));
  renameSync(`${target}.tmp`, target);
}
