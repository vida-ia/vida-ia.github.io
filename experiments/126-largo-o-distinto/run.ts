/** Usage: run.ts SEED [OUT]. What makes it stop paying to be longer: being long already, or being already different? Plays programs with one more filler of their own against the same without it, with aggressive parasites. They are short, long with the same filler in all, long with their own, or all copies of one that grew with the parasites. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { reachable } from '../115-donde-no-miran/core.ts';
import { Parasites, within } from '../102-parasitos/parasites.ts';
import { padded } from '../114-relleno-que-protege/filler.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '126'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Adapted to feasts by then. */
const START = CHANGE + 40_000;
/** Instructions of filler, besides the jump over them. */
const PAD = 12;
/** With this step no program pays more than the least. */
const NO_STEP = 256;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 3_000;
/** Ticks with the parasites; most of the growth of experiment 124 came in the first 5,000. */
const SPURT = 20_000;
const REPEATS = 4;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** The parasites of experiment 112. */
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000, learn: 0.1, aligned: true };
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
  /** Share of the first half, that has its own programs, against the other; null if it ends empty. */
  const contest = (first: Genome[], second: Genome[], s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    // The same draw in both: programs match by position.
    const halves = [pickGenomes(first, EACH, new Rng(s)), pickGenomes(second, EACH, new Rng(s))];
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => halves[founder % 2][founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites(RULES, Array.from({ length: FIRST }, () => halves[fate.below(2)][fate.below(EACH)]), fate);
    let killed = 0;
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      const now = arena.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
      arena.clear((cell) => dead.has(cell));
      killed += dead.size;
    }
    const left = arena.organisms();
    return { share: left.length ? left.filter((o) => o.founder % 2 === 0).length / left.length : null, killed };
  };
  /** Means over the repeats; null if some world ends empty. */
  const contests = (first: Genome[], second: Genome[], n: number) => {
    if (first.length === 0) return null;
    const all = Array.from({ length: REPEATS }, (_, i) => contest(first, second, seed * 10 + n * REPEATS + i));
    if (all.some((c) => c.share === null)) return null;
    return { share: all.reduce((t, c) => t + c.share!, 0) / REPEATS, killed: all.reduce((t, c) => t + c.killed, 0) / REPEATS };
  };
  const rng = new Rng(seed + 3_000_000);
  const filler = () => Uint8Array.from({ length: PAD * 3 }, () => rng.below(256));
  /** The same programs after living with the parasites. */
  const grow = () => {
    if (start.length === 0) return [];
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP };
    const founders = pickGenomes(start, EACH * 2, new Rng(seed + 6_000_000));
    const past = new World(config, seed + 7_000_000, []);
    scatter(past, config, (founder) => founders[founder]);
    const chance = new Rng(seed + 8_000_000);
    const fate = new Rng(seed + 9_000_000);
    const parasites = new Parasites(RULES, Array.from({ length: FIRST }, () => founders[fate.below(founders.length)]), fate);
    while (past.tick < SPURT && past.organisms().length > 0) {
      past.step();
      past.clear(() => chance.chance(ACCIDENT));
      const now = past.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => past.organismAt(cell)?.genome ?? null);
      past.clear((cell) => dead.has(cell));
    }
    return past.organisms().map((o) => o.genome.slice());
  };
  const mean = (values: number[]) => values.reduce((t, v) => t + v, 0) / values.length;
  const pick = new Rng(seed + 4_000_000);
  const measure = (programs: Genome[]) => (programs.length === 0 ? null : {
    living: programs.length,
    length: mean(programs.map((g) => g.length / 3)),
    reach: mean(programs.map((g) => reachable(g).size)),
    kinds: new Set(programs.map((g) => g.join())).size / programs.length,
    // Share of pairs that differ in at most 3 bytes.
    alike: mean(Array.from({ length: 2_000 }, () => (within(programs[pick.below(programs.length)], programs[pick.below(programs.length)], 3) ? 1 : 0))),
  });
  const grown = grow();
  const longer = (programs: Genome[], n: number) => contests(programs.map((g) => padded(g, filler())), programs, n);
  const common = filler();
  const sameLong = start.map((g) => padded(g, common));
  const ownLong = start.map((g) => padded(g, filler()));
  /** Copies of the most common program after the spurt. */
  const copies = () => {
    const count = new Map<string, { program: Genome; times: number }>();
    for (const g of grown) {
      const key = g.join();
      const seen = count.get(key);
      if (seen) seen.times++;
      else count.set(key, { program: g, times: 1 });
    }
    const top = [...count.values()].reduce((a, b) => (b.times > a.times ? b : a));
    return grown.map(() => top.program);
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, before: measure(start), after: measure(grown),
    short: longer(start, 0), sameLong: longer(sameLong, 1), ownLong: longer(ownLong, 2), grown: longer(grown, 3), copies: grown.length === 0 ? null : longer(copies(), 4),
  }));
  renameSync(`${target}.tmp`, target);
}
