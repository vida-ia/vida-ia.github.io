/** Usage: run.ts SEED [OUT]. Do those that mix with the nearest one send more of their young far away than those that mix with anyone? Programs whose length cannot change live with parasites that always leave twenty young, move one cell at most in a tick and are born where the host died; four in ten of the young sent far away are lost, and mixing is free. Founders send from none to ten in ten of their young and mix from none to ten in ten of their births, and each child inherits both with changes of one tenth in one birth in ten. In some games the partner is any of the living and in others the nearest one, with parasites and without them. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '190'}`);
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
/** Share of the young born far away that is lost, and of the mixed ones when mixing costs. */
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
  /** At each look: sum of the tenths of their births that the living mix, sum of the instructions of the living, sum of the tenths of their young that the living send far away, all the living, and hosts killed so far. */
  const game = (start: Genome[], mixAnywhere: true | 'nearest', infected: boolean, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, afarRate: DRIFT, farLoss: LOSS, keepLength: true, mixRate: 1, mixAnywhere, doseRate: DRIFT };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    for (let founder = 0; founder < config.founders; founder++) {
      let cell = arena.rng.below(arena.food.length);
      while (arena.organismAt(cell)) cell = arena.rng.below(arena.food.length);
      const one = arena.place(start[pick.below(start.length)], cell, config.founderEnergy, founder);
      one.afar = founder % 11;
      one.dose = Math.floor(founder / 11) % 11;
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach: 1, fixed: BROOD, width: config.width, height: config.height },
      Array.from({ length: infected ? FIRST : 0 }, () => ({ key: start[fate.below(start.length)], brood: BROOD, cell: fate.below(cells) })), fate);
    // Those that come from outside inherit like one of the living or, if there are none, like one of the last.
    let last = parasites.all;
    let killed = 0;
    const looks: { dose: number; length: number; afar: number; hosts: number; killed: number }[] = [];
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
      looks.push({ dose: left.reduce((sum, o) => sum + (o.dose ?? 0), 0), length: left.reduce((sum, o) => sum + o.genome.length / 3, 0), afar: left.reduce((sum, o) => sum + o.afar!, 0), hosts: left.length, killed });
    }
    return looks;
  };
  const s = seed * 10;
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: start.length === 0 ? null : { anyone: game(start, true, true, s), nearest: game(start, 'nearest', true, s + 1), healthyAnyone: game(start, true, false, s + 2), healthyNearest: game(start, 'nearest', false, s + 3) } }));
  renameSync(`${target}.tmp`, target);
}
