/** Usage: run.ts SEED [OUT]. A few copies of a program that improved after a change of food are released among those who had not, without mutation, with one parent or mixing all, half or a tenth of the births, and the populations compete at the end. Apart from that, it measures how fast the improved program grows with one parent. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '092'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
const LAST = CHANGE + 40_000;
/** Programs of the improved population tried before giving up, and the share of descendants against the old ones that makes one better. */
const TRIED = 10;
const BETTER = 0.9;
/** Improved copies among the 1,200 founders. */
const COPIES = 60;
/** Ticks from the release to the end. */
const SPREAD = 10_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 3_000;
/** Each duel is played this many times with each side in each place, so that equals tie exactly. */
const REPEATS = 2;
/** Growth is measured in this many worlds of its own, until the improved program is half of the population or this many ticks pass. */
const GROWTH = { worlds: 3, ticks: 3_000, every: 25 };
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
const ARMS: Record<string, Partial<SimConfig>> = {
  plain: {},
  /** The same partners, anyone alive; only how many births are mixed changes. A tenth is that of experiment 064. */
  always: { mixRate: 1, mixAnywhere: true },
  half: { mixRate: 0.5, mixAnywhere: true },
  tenth: { mixRate: 0.1, mixAnywhere: true },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const world = stockedWorld(base, seed);
  const luck = new Rng(seed + 1_000_000);
  const living = () => world.organisms().map((o) => o.genome.slice());
  let old: Genome[] = [];
  while (world.tick < LAST && world.organisms().length > 0) {
    if (world.tick === CHANGE) {
      Object.assign(base, FOOD.feasts);
      old = living();
    }
    world.step();
    if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
  }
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
  /** The first program of the improved population that beats the old one by itself. */
  const candidates = world.organisms().length ? pickGenomes(living(), Math.min(TRIED, world.organisms().length), new Rng(seed)) : [];
  const better = candidates.find((genome) => breeds(genome) && (duel([genome], old) ?? 0) >= BETTER);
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
  /** With one parent, how much the log odds of descending from the released copies change, and in how many ticks. */
  const growth = (improved: Genome) => {
    const config = { ...withoutMutation(base), founders: EACH * 2 };
    const every = EACH * 2 / COPIES;
    const odds = (own: number, all: number) => Math.log((own + 0.5) / (all - own + 0.5));
    return Array.from({ length: GROWTH.worlds }, (_, i) => {
      const s = seed * 10 + 5 + i;
      const others = pickGenomes(old, EACH * 2, new Rng(s));
      const spread = new World(config, s, []);
      scatter(spread, config, (founder) => (founder % every === 0 ? improved : others[founder]));
      const chance = new Rng(s + 1_000_000);
      let [own, all] = [COPIES, EACH * 2];
      while (spread.tick < GROWTH.ticks && own > 0 && own * 2 < all) {
        for (let tick = 0; tick < GROWTH.every; tick++) {
          spread.step();
          spread.clear(() => chance.chance(ACCIDENT));
        }
        const living = spread.organisms();
        [own, all] = [living.filter((o) => o.founder % every === 0).length, living.length];
      }
      return { change: odds(own, all) - odds(COPIES, EACH * 2), ticks: spread.tick };
    });
  };
  const describe = (group: Genome[]) => ({
    living: group.length,
    /** Share of exact copies of the improved program, and of those unable to breed. */
    copies: group.filter((g) => text(g) === text(better!)).length / group.length,
    sterile: group.filter((g) => !breeds(g)).length / group.length,
    old: duel(group, old),
  });
  const left = better && Object.fromEntries(Object.entries(ARMS).map(([name, mixing]) => [name, release(better, mixing)]));
  const report = left && {
    groups: Object.fromEntries(Object.entries(left).map(([name, group]) => [name, describe(group)])),
    /** Each amount of mixing against one parent. */
    duels: { always: duel(left.always, left.plain), half: duel(left.half, left.plain), tenth: duel(left.tenth, left.plain) },
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, old: old.length, improved: better !== undefined, ...(report ?? { groups: null, duels: null }), growth: better ? growth(better) : null }));
  renameSync(`${target}.tmp`, target);
}
