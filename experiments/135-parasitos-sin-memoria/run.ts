/** Usage: run.ts SEED [OUT]. Does a family made alike fall because it is alike, or because its parasites already knew that program? As in experiment 134, with parasites of middle strength: when the descendants of a rare program are one in five, all of them get the most common program among them, or keep their own; and the parasites that know the family forget it, or do not. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites, within } from '../102-parasitos/parasites.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '135'}`);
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
/** Ticks that the family has to become common, and those that it is followed from then on. */
const PATIENCE = 3_000;
/** Share of the living that makes a family common. */
const COMMON = 0.2;
/** Ticks between counts until it is common, and those of the looks after that. */
const EACH_LOOK = 50;
const AFTER = [250, 500, 1_000];
/** One of each so many founders is a copy of the program. */
const RARE = 20;
/** The two programs differ in more instructions than this: a parasite that knows one enters the other less than once in a thousand tries. */
const UNLIKE = 9;
const REPEATS = 8;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** Those of experiment 112; the young in each victim are given apart. */
const RULES = { fit: 0.5, death: 0.005, most: 20_000, learn: 0.1, aligned: true };
/** Ticks that a program has to live alone, and how many of the most common ones are tried. */
const TRIAL = 1_000;
const TRIED = 20;
const BROOD = 3;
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
  /** Whether a world with only copies of it is still full after a while without parasites: some common programs are sterile. */
  const lives = (program: Genome) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const arena = new World(config, seed + 5_000_000, []);
    scatter(arena, config, () => program);
    const chance = new Rng(seed + 6_000_000);
    while (arena.tick < TRIAL && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
    }
    return arena.organisms().length >= EACH / 2;
  };
  /** The most common program of those that can live alone, and all the others that are unlike it; null if there is none among the first ones. */
  const top = () => {
    const count = new Map<string, { program: Genome; times: number }>();
    for (const g of start) {
      const seen = count.get(g.join());
      if (seen) seen.times++;
      else count.set(g.join(), { program: g, times: 1 });
    }
    const first = [...count.values()].sort((a, b) => b.times - a.times).slice(0, TRIED).find((c) => lives(c.program));
    return first && { ...first, others: start.filter((g) => !within(g, first.program, UNLIKE)) };
  };
  /** One game; null if the family never becomes common. */
  const contest = (program: Genome, others: Genome[], alike: boolean, forget: boolean, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    const founders = Array.from({ length: EACH * 2 }, (_, i) => (i % RARE === 0 ? program : others[pick.below(others.length)]));
    scatter(arena, config, (founder) => founders[founder]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites({ ...RULES, brood: BROOD }, Array.from({ length: FIRST }, () => founders[fate.below(EACH * 2)]), fate);
    const family = () => arena.organisms().filter((o) => o.founder % RARE === 0);
    const count = (): [number, number] => {
      const own = family().length;
      return [own, arena.organisms().length - own];
    };
    let common: { tick: number; kinds: number; most: number; keys: number; know: number; looks: [number, number][] } | null = null;
    while (common ? common.looks.length <= AFTER.length : arena.tick < PATIENCE) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      const now = arena.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
      arena.clear((cell) => dead.has(cell));
      if (common) {
        if (AFTER.includes(arena.tick - common.tick)) common.looks.push(count());
        continue;
      }
      if (arena.tick % EACH_LOOK) continue;
      const [own, rest] = count();
      if (own === 0) return null;
      if (own / (own + rest) < COMMON) continue;
      const times = new Map<string, { program: Genome; times: number }>();
      for (const { genome } of family()) {
        const seen = times.get(genome.join());
        if (seen) seen.times++;
        else times.set(genome.join(), { program: genome, times: 1 });
      }
      const most = [...times.values()].reduce((a, b) => (b.times > a.times ? b : a));
      // The programs of the others are what the parasites know once they forget the family.
      const strangers = arena.organisms().filter((o) => o.founder % RARE !== 0).map((o) => o.genome);
      const kinds = [...times.values()].map((t) => t.program);
      const known = new Map<Genome, boolean>();
      const knows = (key: Genome) => {
        if (!known.has(key)) known.set(key, kinds.some((program) => within(program, key, UNLIKE)));
        return known.get(key)!;
      };
      const know = parasites.keys.filter(knows).length;
      if (forget) {
        const lesson = new Rng(s + 4_000_000);
        parasites.keys = parasites.keys.map((key) => (knows(key) ? strangers[lesson.below(strangers.length)] : key));
      }
      for (const organism of family()) {
        // Both ways start afresh, so that only the program differs.
        organism.pc = 0;
        organism.registers.fill(0);
        if (alike) organism.genome = most.program.slice();
      }
      common = { tick: arena.tick, kinds: times.size, most: most.times, keys: parasites.keys.length, know, looks: [[own, rest]] };
    }
    return common;
  };
  const all = (program: Genome, others: Genome[]) => Array.from({ length: REPEATS }, (_, i) => {
    const play = (alike: boolean, forget: boolean) => contest(program, others, alike, forget, seed * 10 + i);
    const own = play(false, false);
    return own && { own, alike: play(true, false)!, ownForgotten: play(false, true)!, alikeForgotten: play(true, true)! };
  });
  const first = start.length === 0 ? undefined : top();
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: start.length, first: first && first.others.length > 0 ? {
      times: first.times, others: first.others.length, games: all(first.program, first.others),
    } : null,
  }));
  renameSync(`${target}.tmp`, target);
}
