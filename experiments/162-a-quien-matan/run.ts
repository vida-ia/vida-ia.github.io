/** Usage: run.ts SEED [OUT]. Does mixing pay because parasites kill many, or because of whom they kill? As in experiment 161, programs of an adapted population share a world, nine in ten mixing three births in ten and the others none, and nobody changes habit. They play with parasites that always leave twenty young, again with as many deaths in each tick but of hosts drawn at random, and again without any. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '162'}`);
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
const STRETCH = 2_000;
/** Each so many ticks it counts the share of the living that never mix, for the average of the stretch. */
const EVERY = 100;
/** Share of the births that the others mix. */
const SOME = 0.3;
/** Young that all parasites always leave. */
const BROOD = 20;
/** One in so many never mixes. */
const MINORITY = 10;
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
  /** At the end of each stretch: average share that never mixes in it, hosts that never mix, average length, hosts, parasites and the hosts killed so far. */
  const game = (start: Genome[], deaths: readonly number[] | null, s: number) => {
    const infected = deaths === null;
    const toll: number[] = [];
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, mixRate: SOME, mixAnywhere: true, mixOnly: 'even', keepLength: true, lengthCost: 0 };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    // Even founders mix now and then, and odd ones never.
    for (let i = 0; i < config.founders;) {
      const cell = arena.rng.below(arena.food.length);
      if (arena.organismAt(cell)) continue;
      const never = i % MINORITY === 0;
      arena.place(start[pick.below(start.length)], cell, config.founderEnergy, 2 * i++ + (never ? 1 : 0));
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach: null, fixed: BROOD, width: config.width, height: config.height },
      Array.from({ length: infected ? FIRST : 0 }, () => ({ key: start[fate.below(start.length)], brood: BROOD, cell: fate.below(cells) })), fate);
    // Those that come from outside inherit like one of the living or, if there are none, like one of the last.
    let last = parasites.all;
    let killed = 0;
    let alone = 0;
    let times = 0;
    const looks: { share: number | null; never: number; length: number | null; hosts: number; parasites: number; killed: number }[] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (parasites.all.length > 0) last = parasites.all;
      const hosts = arena.organisms();
      if (infected && hosts.length > 0 && fate.chance(ARRIVAL)) {
        parasites.all.push({ key: hosts[fate.below(hosts.length)].genome, brood: last[fate.below(last.length)].brood, cell: fate.below(cells) });
      }
      const dead = parasites.step((cell) => arena.organismAt(cell)?.genome ?? null);
      if (deaths) {
        // As many as there, or all that are left.
        const pool = arena.organisms().map((o) => o.cell);
        for (let i = Math.min(deaths[arena.tick - 1] ?? 0, pool.length); i > 0; i--) {
          const k = fate.below(pool.length);
          dead.add(pool[k]);
          pool[k] = pool[pool.length - 1];
          pool.pop();
        }
      }
      const fallen = arena.clear((cell) => dead.has(cell));
      toll.push(fallen);
      killed += fallen;
      if (arena.tick % EVERY === 0) {
        const alive = arena.organisms();
        if (alive.length > 0) {
          alone += alive.filter((o) => o.founder % 2 === 1).length / alive.length;
          times++;
        }
      }
      if (arena.tick % STRETCH !== 0) continue;
      const left = arena.organisms();
      looks.push({ share: times > 0 ? alone / times : null, never: left.filter((o) => o.founder % 2 === 1).length, length: left.length > 0 ? left.reduce((sum, o) => sum + o.genome.length / 3, 0) / left.length : null, hosts: left.length, parasites: parasites.all.length, killed });
      alone = 0;
      times = 0;
    }
    return { looks, toll };
  };
  let games = null;
  if (start.length > 0) {
    const parasites = game(start, null, seed * 10);
    games = { parasites: parasites.looks, random: game(start, parasites.toll, seed * 10).looks, none: game(start, [], seed * 10).looks };
  }
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games }));
  renameSync(`${target}.tmp`, target);
}
