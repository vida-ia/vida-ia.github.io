/** Usage: run.ts SEED [OUT]. How much do programs mix if they can only do it with whoever is nearest? As in experiment 164, programs of an adapted population inherit the share of their births that they mix, drawn at random for the founders and now and then a tenth up or down. Partners are any of the living or the nearest one, with parasites that always leave twenty young and without any. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { Spreading } from '../144-cada-vez-peores/spreading.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '165'}`);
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
const CONTEST = 32_000;
/** At the end of each stretch of so many ticks it looks at the parasites and their hosts. */
const STRETCH = 8_000;
/** Each so many ticks it counts the share of the living that mix, for the average of the stretch. */
const EVERY = 100;
/** Chance that a child inherits one tenth more or one fewer. */
const DOSE_CHANGE = 1 / 20;
/** Doses, from none to all of the births in tenths. */
const DOSES = 11;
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
  /** At the end of each stretch: average share of the births that the living mix in it, how many living have each dose, average length, hosts, parasites and the hosts killed so far. */
  const game = (start: Genome[], near: boolean, infected: boolean, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, mixRate: 1, mixAnywhere: near ? 'nearest' : true, doseRate: DOSE_CHANGE, keepLength: true, lengthCost: 0 };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    for (let founder = 0; founder < config.founders;) {
      const cell = arena.rng.below(arena.food.length);
      if (arena.organismAt(cell)) continue;
      arena.place(start[pick.below(start.length)], cell, config.founderEnergy, founder++).dose = pick.below(DOSES);
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach: null, fixed: BROOD, width: config.width, height: config.height },
      Array.from({ length: infected ? FIRST : 0 }, () => ({ key: start[fate.below(start.length)], brood: BROOD, cell: fate.below(cells) })), fate);
    // Those that come from outside inherit like one of the living or, if there are none, like one of the last.
    let last = parasites.all;
    let killed = 0;
    let doses = 0;
    let times = 0;
    const looks: { dose: number | null; each: number[]; length: number | null; hosts: number; parasites: number; killed: number }[] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (parasites.all.length > 0) last = parasites.all;
      const hosts = arena.organisms();
      if (infected && hosts.length > 0 && fate.chance(ARRIVAL)) {
        parasites.all.push({ key: hosts[fate.below(hosts.length)].genome, brood: last[fate.below(last.length)].brood, cell: fate.below(cells) });
      }
      const dead = parasites.step((cell) => arena.organismAt(cell)?.genome ?? null);
      killed += arena.clear((cell) => dead.has(cell));
      if (arena.tick % EVERY === 0) {
        const alive = arena.organisms();
        if (alive.length > 0) {
          doses += alive.reduce((sum, o) => sum + o.dose!, 0) / alive.length / (DOSES - 1);
          times++;
        }
      }
      if (arena.tick % STRETCH !== 0) continue;
      const left = arena.organisms();
      const each: number[] = Array(DOSES).fill(0);
      for (const o of left) each[o.dose!]++;
      looks.push({ dose: times > 0 ? doses / times : null, each, length: left.length > 0 ? left.reduce((sum, o) => sum + o.genome.length / 3, 0) / left.length : null, hosts: left.length, parasites: parasites.all.length, killed });
      doses = 0;
      times = 0;
    }
    return looks;
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: start.length === 0 ? null : { any: game(start, false, true, seed * 10), near: game(start, true, true, seed * 10), anyFree: game(start, false, false, seed * 10), nearFree: game(start, true, false, seed * 10) } }));
  renameSync(`${target}.tmp`, target);
}
