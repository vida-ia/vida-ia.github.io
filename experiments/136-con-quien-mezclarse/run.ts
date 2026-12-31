/** Usage: run.ts SEED [OUT]. Whom should a rare program mix with? Copies of one program of an adapted population, one founder in twenty, share a world with other programs of it, unlike that one, which never mix. Its descendants never mix either, or one birth in ten mixes with another of the family, or with anyone. With parasites of two strengths or with none. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '136'}`);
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
/** One of each so many founders is a copy of the program. */
const RARE = 20;
/** The two programs differ in more instructions than this: a parasite that knows one enters the other less than once in a thousand tries. */
const UNLIKE = 9;
const REPEATS = 6;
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
const BROODS = { high: 8, strong: 20 };
/** Chance that a birth in the family mixes. */
const RATE = 0.1;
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
  /** Descendants of the copies of the program and of the others at each look. */
  const contest = (program: Genome, others: Genome[], mixing: Partial<SimConfig>, brood: number | null, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, ...mixing };
    const arena = new World(config, s, []);
    const pick = new Rng(s + 3_000_000);
    const founders = Array.from({ length: EACH * 2 }, (_, i) => (i % RARE === 0 ? program : others[pick.below(others.length)]));
    scatter(arena, config, (founder) => founders[founder]);
    // From here on the founder number only tells the family, odd, from the others, even.
    for (const organism of arena.organisms()) organism.founder = organism.founder % RARE === 0 ? 1 : 0;
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites({ ...RULES, brood: brood ?? 0 }, brood ? Array.from({ length: FIRST }, () => founders[fate.below(EACH * 2)]) : [], fate);
    const looks: [number, number][] = [];
    while (arena.tick < CONTEST) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (brood) {
        const now = arena.organisms();
        if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
        const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
        arena.clear((cell) => dead.has(cell));
      }
      if (!LOOKS.includes(arena.tick)) continue;
      const left = arena.organisms();
      const copies = left.filter((o) => o.founder === 1).length;
      looks.push([copies, left.length - copies]);
    }
    return looks;
  };
  const all = (program: Genome, others: Genome[], mixing: Partial<SimConfig>, brood: number | null) => Array.from({ length: REPEATS }, (_, i) => contest(program, others, mixing, brood, seed * 10 + i));
  const each = (mixing: Partial<SimConfig>) => ({
    healthy: all(first!.program, first!.others, mixing, null), high: all(first!.program, first!.others, mixing, BROODS.high), strong: all(first!.program, first!.others, mixing, BROODS.strong),
  });
  const first = start.length === 0 ? undefined : top();
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: start.length, first: first && first.others.length > 0 ? {
times: first.times, others: first.others.length, alone: each({}),
      family: each({ mixRate: 0, oddMixRate: RATE, mixAnywhere: 'side' }), anyone: each({ mixRate: 0, oddMixRate: RATE, mixAnywhere: true }),
    } : null,
  }));
  renameSync(`${target}.tmp`, target);
}
