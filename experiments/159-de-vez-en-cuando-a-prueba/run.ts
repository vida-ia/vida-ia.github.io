/** Usage: run.ts SEED [OUT]. Does mixing now and then beat never mixing, and always mixing? In experiment 158 programs that inherit how much they mix settle near three births in ten. Here, as in experiment 157, two halves with the same programs of an adapted population share a world for long with parasites that always leave twenty young: one half mixes three births in ten and the other none, or all. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { Spreading } from '../144-cada-vez-peores/spreading.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '159'}`);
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
const CONTEST = 72_000;
/** At the end of each stretch of so many ticks it looks at the parasites and their hosts. */
const STRETCH = 8_000;
/** Each so many ticks it counts the share of the living that mix now and then, for the average of the stretch. */
const EVERY = 100;
/** Chance that a child has the habit of the other half. */
const SWITCH = 1 / 100;
/** Share of the births that the half in the middle mixes, about what experiment 158 ended with. */
const SOME = 0.3;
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
  /** At the end of each stretch: average share that the half in the middle has in it, its hosts, average length, hosts, parasites, the average that they inherit and the hosts killed so far. */
  const game = (start: Genome[], rival: number, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, mixRate: SOME, oddMixRate: rival, mixAnywhere: true, switchRate: SWITCH, keepLength: true, lengthCost: 0 };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    const founders = Array.from({ length: EACH }, () => start[pick.below(start.length)]);
    scatter(arena, config, (founder) => founders[founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const cells = config.width * config.height;
    const parasites = new Spreading({ ...RULES, reach: null, fixed: BROOD, width: config.width, height: config.height },
      Array.from({ length: FIRST }, () => ({ key: start[fate.below(start.length)], brood: BROOD, cell: fate.below(cells) })), fate);
    // Those that come from outside inherit like one of the living or, if there are none, like one of the last.
    let last = parasites.all;
    let killed = 0;
    let mixing = 0;
    let times = 0;
    const looks: { share: number | null; mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }[] = [];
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
      if (arena.tick % EVERY === 0) {
        const alive = arena.organisms();
        if (alive.length > 0) {
          mixing += alive.filter((o) => o.founder % 2 === 0).length / alive.length;
          times++;
        }
      }
      if (arena.tick % STRETCH !== 0) continue;
      const some = parasites.all.length > 0 ? parasites.all : last;
      const left = arena.organisms();
      looks.push({ share: times > 0 ? mixing / times : null, mixers: left.filter((o) => o.founder % 2 === 0).length, length: left.length > 0 ? left.reduce((sum, o) => sum + o.genome.length / 3, 0) / left.length : null, hosts: left.length, parasites: parasites.all.length, brood: some.reduce((sum, p) => sum + p.brood, 0) / some.length, killed });
      mixing = 0;
      times = 0;
    }
    return looks;
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, games: start.length === 0 ? null : { never: game(start, 0, seed * 10), always: game(start, 1, seed * 10) } }));
  renameSync(`${target}.tmp`, target);
}
