/** Usage: run.ts SEED [OUT]. Is it better to be rare? Copies of two unlike programs of an adapted population share a world, one of them rare and the other common, and then the other way round; with parasites of middle strength or with none. As a control, a program that is rare among copies of it that carry filler, without parasites. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites, within } from '../102-parasitos/parasites.ts';
import { padded } from '../114-relleno-que-protege/filler.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '129'}`);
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
const CONTEST = 2_000;
/** Ticks of a contest when it counts how many are left of each half. */
const LOOKS = [250, 500, 1_000, CONTEST];
/** Instructions of filler, besides the jump over them. */
const PAD = 12;
/** One of each ten founders is of the rare program. */
const RARE = 10;
/** The two programs differ in more instructions than this: a parasite that knows one enters the other less than once in a thousand tries. */
const UNLIKE = 9;
const REPEATS = 4;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** Those of experiment 112, but with 3 young in each victim instead of 20: the middle strength of experiment 120. */
const RULES = { fit: 0.5, death: 0.005, brood: 3, most: 20_000, learn: 0.1, aligned: true };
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
  /** The most common program, and the most common of those unlike it; null if there is none. */
  const pair = () => {
    const count = new Map<string, { program: Genome; times: number }>();
    for (const g of start) {
      const seen = count.get(g.join());
      if (seen) seen.times++;
      else count.set(g.join(), { program: g, times: 1 });
    }
    const order = [...count.values()].sort((x, y) => y.times - x.times);
    const other = order.find((o) => !within(o.program, order[0].program, UNLIKE));
    return other ? [order[0], other] : null;
  };
  const two = pair();
  /** Descendants of the rare program and of the common one at each look. */
  const contest = (rare: Genome, common: Genome, sick: boolean, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const arena = new World(config, s, []);
    const program = (founder: number) => (founder % RARE === 0 ? rare : common);
    scatter(arena, config, program);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites(RULES, sick ? Array.from({ length: FIRST }, () => program(fate.below(EACH * 2))) : [], fate);
    const looks: [number, number][] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (sick) {
        const now = arena.organisms();
        if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
        const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
        arena.clear((cell) => dead.has(cell));
      }
      if (!LOOKS.includes(arena.tick)) continue;
      const left = arena.organisms();
      const few = left.filter((o) => o.founder % RARE === 0).length;
      looks.push([few, left.length - few]);
    }
    return looks;
  };
  const all = (rare: Genome, common: Genome, sick: boolean) => Array.from({ length: REPEATS }, (_, i) => contest(rare, common, sick, seed * 10 + i));
  const life = (sick: boolean) => ({ first: all(two![0].program, two![1].program, sick), second: all(two![1].program, two![0].program, sick) });
  /** The program without filler among copies with it: known to win if there are no parasites. */
  const light = (program: Genome) => {
    const rng = new Rng(seed + 3_000_000);
    return all(program, padded(program, Uint8Array.from({ length: PAD * 3 }, () => rng.below(256))), false);
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: start.length, two: two && { times: two.map((t) => t.times), length: two.map((t) => t.program.length / 3), sick: life(true), healthy: life(false), light: light(two[0].program) },
  }));
  renameSync(`${target}.tmp`, target);
}
