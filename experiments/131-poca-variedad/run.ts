/** Usage: run.ts SEED [OUT]. Does mixing need variety to pay? Two halves with the same programs share a world; one mixes every birth within itself and the other never does. They carry few different programs of an adapted population, more, or all of them; with parasites or without them. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites } from '../102-parasitos/parasites.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '131'}`);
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
const REPEATS = 4;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** Those of experiment 112; the young in each victim are given apart. */
const RULES = { fit: 0.5, death: 0.005, most: 20_000, learn: 0.1, aligned: true };
/** Different programs that a world starts with if it has little variety, and if it has more. */
const FEW = 10;
const MORE = 40;
const BROODS = { high: 8, strong: 20 };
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
  while (world.tick < START && world.organisms().length > 0) {
    if (world.tick === CHANGE) Object.assign(own, FOOD.feasts);
    world.step();
    if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
  }
  const start = living();
  /** That many different programs of the population, taken at random; null if there are fewer. */
  const some = (many: number) => {
    const kinds = [...new Map(start.map((g) => [g.join(), g])).values()];
    const pick = new Rng(seed + 5_000_000 + many);
    return kinds.length < many ? null : Array.from({ length: many }, () => kinds.splice(pick.below(kinds.length), 1)[0]);
  };
  /** Living of the half that mixes and of the half that does not at each look. */
  const contest = (programs: Genome[], brood: number | null, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, mixRate: 1, mixOnly: 'even', mixAnywhere: 'side' };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    const founders = Array.from({ length: EACH }, () => programs[pick.below(programs.length)]);
    scatter(arena, config, (founder) => founders[founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites({ ...RULES, brood: brood ?? 0 }, brood ? Array.from({ length: FIRST }, () => founders[fate.below(EACH)]) : [], fate);
    const looks: [number, number][] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (brood) {
        const now = arena.organisms();
        if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
        const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
        arena.clear((cell) => dead.has(cell));
      }
      if (!LOOKS.includes(arena.tick)) continue;
      const left = arena.organisms();
      const mixers = left.filter((o) => o.founder % 2 === 0).length;
      looks.push([mixers, left.length - mixers]);
    }
    return looks;
  };
  const all = (programs: Genome[], brood: number | null) => Array.from({ length: REPEATS }, (_, i) => contest(programs, brood, seed * 10 + i));
  const each = (programs: Genome[]) => ({ healthy: all(programs, null), high: all(programs, BROODS.high), strong: all(programs, BROODS.strong) });
  const [few, more] = [some(FEW), some(MORE)];
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, living: start.length, first: few && more ? { few: each(few), more: each(more), varied: each(start) } : null }));
  renameSync(`${target}.tmp`, target);
}
