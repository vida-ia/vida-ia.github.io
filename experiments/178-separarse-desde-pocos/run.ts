/** Usage: run.ts SEED [OUT]. Does a costly habit of having the young born far away make its way from a few? As in experiment 177, programs of an adapted population that never mix live with parasites that always leave twenty young, move one cell at most in a tick and are born where the host died, or without them. One in ten of the founders has its young born anywhere, but four in ten of those are lost; the young of the others are born next to their mother. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '178'}`);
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
const CONTEST = 8_000;
/** Ticks at which it looks at the two halves. */
const LOOKS = [250, 1_000, 3_000, 8_000];
/** Games of each kind. */
const GAMES = 4;
/** Share of the young born far away that is lost. */
const LOSS = 0.4;
/** One founder in so many has its young born far away. */
const RARE = 10;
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
  /** At each look: living of the half whose young are born far away, all the living, and hosts killed so far. */
  const game = (start: Genome[], infected: boolean, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, bornAnywhere: 'even', farLoss: LOSS, keepLength: true, lengthCost: 0 };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    // Only whether the founder number is even counts.
    for (let founder = 0; founder < config.founders; founder++) {
      let cell = arena.rng.below(arena.food.length);
      while (arena.organismAt(cell)) cell = arena.rng.below(arena.food.length);
      arena.place(start[pick.below(start.length)], cell, config.founderEnergy, founder % RARE === 0 ? 0 : 1);
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach: 1, fixed: BROOD, width: config.width, height: config.height },
      Array.from({ length: infected ? FIRST : 0 }, () => ({ key: start[fate.below(start.length)], brood: BROOD, cell: fate.below(cells) })), fate);
    // Those that come from outside inherit like one of the living or, if there are none, like one of the last.
    let last = parasites.all;
    let killed = 0;
    const looks: { far: number; hosts: number; killed: number }[] = [];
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
      if (!LOOKS.includes(arena.tick)) continue;
      const left = arena.organisms();
      looks.push({ far: left.filter((o) => o.founder % 2 === 0).length, hosts: left.length, killed });
    }
    return looks;
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: start.length === 0 ? null : { parasites: Array.from({ length: GAMES }, (_, i) => game(start, true, seed * 10 + i)), none: Array.from({ length: GAMES }, (_, i) => game(start, false, seed * 10 + i)) } }));
  renameSync(`${target}.tmp`, target);
}
