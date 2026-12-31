/** Usage: run.ts SEED [OUT]. Where do parasites stop if leaving more young shortens their life? How many each one leaves is inherited, as in experiment 144, but now it has a price. Some games start with parasites that leave few and others with those that leave many. As a control, the same number passes on from the same start but does nothing, and all leave five. Hosts are an adapted population that breeds alone. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { Spreading } from '../144-cada-vez-peores/spreading.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '145'}`);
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
const CONTEST = 16_000;
/** Ticks of a game when it looks at the parasites and their hosts. */
const LOOKS = [2_000, 4_000, 8_000, CONTEST];
const REPEATS = 2;
/** Young of the parasites whose life is as long as it was, and of all those that inherit a number that does nothing. */
const BROOD = 5;
const RULES = { fit: 0.5, death: 0.005, learn: 0.1, most: 20_000, change: 0.05 };
/** Parasites at first, and chance that one comes from outside in a tick. */
const FIRST = 100;
const ARRIVAL = 0.05;
/** Young that they leave at first, few or many, and whether what they inherit does something. */
const KINDS = {
  few: { first: 3 },
  many: { first: 12 },
  markFew: { first: 3, fixed: BROOD },
  markMany: { first: 12, fixed: BROOD },
};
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
  /** At each look: hosts, parasites, the average that they inherit and the hosts killed so far. */
  const game = (kind: { first: number; fixed?: number }, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    scatter(arena, config, () => start[pick.below(start.length)]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach: null, price: BROOD, fixed: kind.fixed, width: config.width, height: config.height },
      Array.from({ length: FIRST }, () => ({ key: start[fate.below(start.length)], brood: kind.first, cell: fate.below(cells) })), fate);
    // Those that come from outside inherit like one of the living or, if there are none, like one of the last.
    let last = parasites.all;
    let killed = 0;
    const looks: { hosts: number; parasites: number; brood: number; killed: number }[] = [];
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
      if (!LOOKS.includes(arena.tick)) continue;
      const some = parasites.all.length > 0 ? parasites.all : last;
      looks.push({ hosts: arena.organisms().length, parasites: parasites.all.length, brood: some.reduce((sum, p) => sum + p.brood, 0) / some.length, killed });
    }
    return looks;
  };
  const all = (kind: { first: number; fixed?: number }) => Array.from({ length: REPEATS }, (_, i) => game(kind, seed * 10 + i));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: start.length === 0 ? null : { few: all(KINDS.few), many: all(KINDS.many), markFew: all(KINDS.markFew), markMany: all(KINDS.markMany) } }));
  renameSync(`${target}.tmp`, target);
}
