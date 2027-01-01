/** Usage: run.ts SEED [OUT]. Do hosts escape local parasites if their young are born far away? As in experiment 173, programs of an adapted population that never mix live with parasites that always leave twenty young, move one cell at most in a tick and are born where the host died. The young of the hosts are born next to their mother or anywhere. Also without parasites. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '174'}`);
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
/** Whether the young of the hosts are born anywhere, and whether there are parasites. */
const KINDS: { bornAnywhere?: true; infected: boolean }[] = [
  { infected: true },
  { bornAnywhere: true, infected: true },
  { infected: false },
  { bornAnywhere: true, infected: false },
];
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
  /** Tick at which it ended, hosts left and hosts killed. */
  const game = (start: Genome[], { bornAnywhere, infected }: (typeof KINDS)[number], s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, bornAnywhere, keepLength: true, lengthCost: 0 };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    for (let founder = 0; founder < config.founders;) {
      const cell = arena.rng.below(arena.food.length);
      if (arena.organismAt(cell)) continue;
      arena.place(start[pick.below(start.length)], cell, config.founderEnergy, founder++);
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach: 1, fixed: BROOD, width: config.width, height: config.height },
      Array.from({ length: infected ? FIRST : 0 }, () => ({ key: start[fate.below(start.length)], brood: BROOD, cell: fate.below(cells) })), fate);
    // Those that come from outside inherit like one of the living or, if there are none, like one of the last.
    let last = parasites.all;
    let killed = 0;
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (parasites.all.length > 0) last = parasites.all;
      const hosts = arena.organisms();
      if (infected && hosts.length > 0 && fate.chance(ARRIVAL)) {
        parasites.all.push({ key: hosts[fate.below(hosts.length)].genome, brood: last[fate.below(last.length)].brood, cell: fate.below(cells) });
      }
      const dead = parasites.step((cell) => arena.organismAt(cell)?.genome ?? null);
      killed += arena.clear((cell) => dead.has(cell));
    }
    return { end: arena.tick, hosts: arena.organisms().length, killed };
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: start.length === 0 ? null : KINDS.map((kind) => game(start, kind, seed * 10)) }));
  renameSync(`${target}.tmp`, target);
}
