/** Usage: run.ts SEED [OUT]. A few copies of a program that improved after a change of food are released among those who had not, without mutation, with one parent, mixing every birth with anyone or mixing it with the nearest, and the populations compete at the end. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '093'}`);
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
/** During these first ticks after the release, who the partners of the improved are is written down. */
const FIRST = 500;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
const ARMS: Record<string, Partial<SimConfig>> = {
  plain: {},
  /** Every birth is mixed in both; only who the partner is changes. */
  anyone: { mixRate: 1, mixAnywhere: true },
  nearest: { mixRate: 1, mixAnywhere: 'nearest' },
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
    /** Births of exact copies of the improved program, and how many of them have another as partner. */
    const met = { births: 0, same: 0 };
    spread.observer = { ate: () => {}, attacked: () => {}, mixed: (parent, partner) => {
      if (spread.tick >= FIRST || text(parent.genome) !== text(improved)) return;
      met.births++;
      if (text(partner.genome) === text(improved)) met.same++;
    } };
    const chance = new Rng(s + 1_000_000);
    while (spread.tick < SPREAD && spread.organisms().length > 0) {
      spread.step();
      spread.clear(() => chance.chance(ACCIDENT));
    }
    return { group: spread.organisms().map((o) => o.genome.slice()), met };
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
    groups: Object.fromEntries(Object.entries(left).map(([name, { group, met }]) => [name, { ...describe(group), met }])),
    /** Each kind of partner against one parent. */
    duels: { anyone: duel(left.anyone.group, left.plain.group), nearest: duel(left.nearest.group, left.plain.group) },
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, old: old.length, improved: better !== undefined, ...(report ?? { groups: null, duels: null }) }));
  renameSync(`${target}.tmp`, target);
}
