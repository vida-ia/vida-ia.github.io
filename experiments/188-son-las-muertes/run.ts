/** Usage: run.ts SEED [OUT]. Is it the deaths, and not the parasites, that make sending the young far away spread? Programs that never mix and whose length cannot change lose four in ten of the young that they send far away; founders send from none to ten in ten of their young, and each child inherits that with a change of one tenth in one birth in ten. In some games there are parasites that leave twenty young and land anywhere in each tick. In others there are none, but in each tick the same share of the living as those parasites killed in the same tick dies, chosen at random. And in others there are neither. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '188'}`);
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
const CONTEST = 20_000;
/** Ticks at which it looks at the living. */
const LOOKS = [1_000, 3_000, 8_000, 20_000];
/** Share of the young born far away that is lost. */
const LOSS = 0.4;
/** Share of the births in which the habit changes by one tenth. */
const DRIFT = 0.1;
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
  /** At each look: sum of the instructions of the living, sum of the tenths of their young that the living send far away, all the living, and hosts killed so far. */
  const game = (start: Genome[], infected: boolean, toll: number[] | null, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, afarRate: DRIFT, farLoss: LOSS, keepLength: true };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    for (let founder = 0; founder < config.founders; founder++) {
      let cell = arena.rng.below(arena.food.length);
      while (arena.organismAt(cell)) cell = arena.rng.below(arena.food.length);
      arena.place(start[pick.below(start.length)], cell, config.founderEnergy, founder).afar = founder % 11;
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach: null, fixed: BROOD, width: config.width, height: config.height },
      Array.from({ length: infected ? FIRST : 0 }, () => ({ key: start[fate.below(start.length)], brood: BROOD, cell: fate.below(cells) })), fate);
    // Those that come from outside inherit like one of the living or, if there are none, like one of the last.
    let last = parasites.all;
    let killed = 0;
    /** Share of the living that dies in each tick, accidents aside. */
    const shares: number[] = [];
    const looks: { length: number; afar: number; hosts: number; killed: number }[] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (parasites.all.length > 0) last = parasites.all;
      const hosts = arena.organisms();
      if (infected && hosts.length > 0 && fate.chance(ARRIVAL)) {
        parasites.all.push({ key: hosts[fate.below(hosts.length)].genome, brood: last[fate.below(last.length)].brood, cell: fate.below(cells) });
      }
      const dead = parasites.step((cell) => arena.organismAt(cell)?.genome ?? null);
      const many = arena.organisms().length;
      if (toll) {
        const cells = arena.organisms().map((o) => o.cell);
        for (let left = Math.round((toll[arena.tick - 1] ?? 0) * many); left > 0; left--) {
          const at = fate.below(cells.length);
          dead.add(cells[at]);
          cells[at] = cells[cells.length - 1];
          cells.pop();
        }
      }
      const gone = arena.clear((cell) => dead.has(cell));
      shares.push(many > 0 ? gone / many : 0);
      killed += gone;
      if (!LOOKS.includes(arena.tick)) continue;
      const left = arena.organisms();
      looks.push({ length: left.reduce((sum, o) => sum + o.genome.length / 3, 0), afar: left.reduce((sum, o) => sum + o.afar!, 0), hosts: left.length, killed });
    }
    return { looks, shares };
  };
  const s = seed * 10;
  const far = start.length === 0 ? null : game(start, true, null, s);
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: far && { far: far.looks, random: game(start, false, far.shares, s + 1).looks, healthy: game(start, false, null, s + 2).looks } }));
  renameSync(`${target}.tmp`, target);
}
