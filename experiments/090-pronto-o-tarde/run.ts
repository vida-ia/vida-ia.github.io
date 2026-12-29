/** Usage: run.ts SEED [OUT]. After a change of food, the first program found that beats the old population and one much later are released, a few copies of each, among the old ones, without mutation, with one parent or mixing, and the two populations compete at the end. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { likeness } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '090'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
const LAST = CHANGE + 40_000;
/** Programs of the improved population tried before giving up, and the share of descendants against the old ones that makes one better. */
const TRIED = 10;
const BETTER = 0.9;
/** Improved copies among the 1,200 founders. */
const COPIES = 60;
/** Every how many ticks after the change a better program is looked for, and when it no longer counts as early. */
const CHECK = 1_000;
const EARLY = 10_000;
/** Ticks from the release to the end. */
const SPREAD = 10_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 3_000;
/** Each duel is played this many times with each side in each place, so that equals tie exactly. */
const REPEATS = 2;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
const ARMS: Record<string, Partial<SimConfig>> = {
  plain: {},
  placed: { mixRate: 1, mixAnywhere: true },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** Share of a in a full world with feasts and accidents, without mutation or mixing; null if it ends empty. */
  const contest = (a: Genome[], b: Genome[], s: number) => {
    const config = { ...withoutMutation(base), founders: EACH * 2 };
    const groups = [a, b].map((group) => pickGenomes(group, EACH, new Rng(s)));
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => groups[founder % 2][founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
    }
    const left = arena.organisms();
    return left.length ? left.filter((o) => o.founder % 2 === 0).length / left.length : null;
  };
  /** Mean share of a, with the sides changed half of the times; null if some world ends empty. */
  const duel = (a: Genome[], b: Genome[]) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let i = 0; i < REPEATS; i++) {
      const [there, back] = [contest(a, b, seed * 10 + i), contest(b, a, seed * 10 + i)];
      if (there === null || back === null) return null;
      total += (there + 1 - back) / 2;
    }
    return total / REPEATS;
  };
  const known = new Map<string, boolean>();
  const text = (genome: Genome) => Buffer.from(genome).toString('base64');
  const breeds = (genome: Genome) => {
    if (!known.has(text(genome))) known.set(text(genome), canBreed(genome, base));
    return known.get(text(genome))!;
  };
  const world = stockedWorld(base, seed);
  const luck = new Rng(seed + 1_000_000);
  const living = () => world.organisms().map((o) => o.genome.slice());
  let old: Genome[] = [];
  /** The first of some programs of a population that beats the old one by itself. */
  const find = (group: Genome[]) => (group.length ? pickGenomes(group, Math.min(TRIED, group.length), new Rng(seed)) : [])
    .find((genome) => breeds(genome) && (contest([genome], old, seed * 10) ?? 0) >= BETTER && (duel([genome], old) ?? 0) >= BETTER);
  let early: { genome: Genome; after: number } | null = null;
  while (world.tick < LAST && world.organisms().length > 0) {
    if (world.tick === CHANGE) {
      Object.assign(base, FOOD.feasts);
      old = living();
    }
    const after = world.tick - CHANGE;
    if (!early && after > 0 && after <= EARLY && after % CHECK === 0) {
      const genome = find(living());
      if (genome) early = { genome, after };
    }
    world.step();
    if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
  }
  const late = find(living());
  /** The population left some time after releasing the copies among the old ones. */
  const release = (improved: Genome, mixing: Partial<SimConfig>) => {
    const config = { ...withoutMutation(base), ...mixing, founders: EACH * 2 };
    const s = seed * 10 + 9;
    const others = pickGenomes(old, EACH * 2, new Rng(s));
    const spread = new World(config, s, []);
    // One of every so many founders is a copy, wherever chance puts it.
    scatter(spread, config, (founder) => (founder % (EACH * 2 / COPIES) === 0 ? improved : others[founder]));
    const chance = new Rng(s + 1_000_000);
    while (spread.tick < SPREAD && spread.organisms().length > 0) {
      spread.step();
      spread.clear(() => chance.chance(ACCIDENT));
    }
    return spread.organisms().map((o) => o.genome.slice());
  };
  const describe = (group: Genome[], improved: Genome) => ({
    living: group.length,
    /** Share of exact copies of the improved program, and of those unable to breed. */
    copies: group.filter((g) => text(g) === text(improved)).length / group.length,
    sterile: group.filter((g) => !breeds(g)).length / group.length,
    old: duel(group, old),
  });
  const follow = (improved: Genome) => {
    const [plain, placed] = [release(improved, ARMS.plain), release(improved, ARMS.placed)];
    return {
      plain: describe(plain, improved), placed: describe(placed, improved), mixed: duel(placed, plain),
      /** How alike it is to the old programs, and to the closest of them. */
      likeness: old.reduce((sum, g) => sum + likeness(improved, g), 0) / old.length,
      closest: old.reduce((most, g) => Math.max(most, likeness(improved, g)), 0),
    };
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, old: old.length, after: early?.after ?? null, early: early && follow(early.genome), late: late ? follow(late) : null }));
  renameSync(`${target}.tmp`, target);
}
