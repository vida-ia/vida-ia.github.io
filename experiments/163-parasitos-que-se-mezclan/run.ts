/** Usage: run.ts SEED [OUT]. Does it pay parasites to mix? As in experiment 160, programs of an adapted population live with parasites that always leave twenty young, and all of them mix the same share of their births, which never changes: none or three in ten. Half of the parasites mix half of their young with the key of another parasite, and the other half never does; the young inherit the habit, and one in a hundred has the other. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '163'}`);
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
const STRETCH = 8_000;
/** Births that everyone mixes, in tenths. */
const DOSES = [0, 3];
/** Share of the young that the parasites that mix do mix. */
const MIXING = 0.5;
/** Chance that a young parasite has the other habit. */
const SWITCH = 1 / 100;
/** Each so many ticks it counts the share of the parasites that mix, for the average of the stretch. */
const EVERY = 20;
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
  /** At the end of each stretch: average share of the parasites that mix in it, average length of the programs, hosts, parasites, and births and hosts killed so far. */
  const game = (start: Genome[], dose: number, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, mixRate: 1, mixAnywhere: true, keepLength: true, lengthCost: 0 };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    for (let founder = 0; founder < config.founders;) {
      const cell = arena.rng.below(arena.food.length);
      if (arena.organismAt(cell)) continue;
      arena.place(start[pick.below(start.length)], cell, config.founderEnergy, founder++).dose = dose;
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach: null, fixed: BROOD, mix: MIXING, switches: SWITCH, width: config.width, height: config.height },
      Array.from({ length: FIRST }, (_, i) => ({ key: start[fate.below(start.length)], brood: BROOD, cell: fate.below(cells), mixes: i % 2 === 0 })), fate);
    // Those that come from outside have the habit of one of the living or, if there are none, of one of the last.
    let last = parasites.all;
    let mixing = 0;
    let times = 0;
    let killed = 0;
    const looks: { share: number | null; length: number | null; hosts: number; births: number; parasites: number; killed: number }[] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (parasites.all.length > 0) last = parasites.all;
      const hosts = arena.organisms();
      if (hosts.length > 0 && fate.chance(ARRIVAL)) {
        parasites.all.push({ key: hosts[fate.below(hosts.length)].genome, brood: BROOD, cell: fate.below(cells), mixes: last[fate.below(last.length)].mixes });
      }
      const dead = parasites.step((cell) => arena.organismAt(cell)?.genome ?? null);
      killed += arena.clear((cell) => dead.has(cell));
      if (arena.tick % EVERY === 0 && parasites.all.length > 0) {
        mixing += parasites.all.filter((p) => p.mixes).length / parasites.all.length;
        times++;
      }
      if (arena.tick % STRETCH !== 0) continue;
      const left = arena.organisms();
      looks.push({ share: times > 0 ? mixing / times : null, length: left.length > 0 ? left.reduce((sum, o) => sum + o.genome.length / 3, 0) / left.length : null, hosts: left.length, births: arena.totals.births, parasites: parasites.all.length, killed });
      mixing = 0;
      times = 0;
    }
    return looks;
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: start.length === 0 ? null : DOSES.map((dose) => game(start, dose, seed * 10)) }));
  renameSync(`${target}.tmp`, target);
}
