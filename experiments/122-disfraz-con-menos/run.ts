/** Usage: run.ts SEED [OUT]. Two halves of adapted programs share a world with parasites of middle strength. Either both carry the same and only one mixes, or neither mixes and they differ in the filler: none, the same to all, or their own. One contest is repeated with aggressive parasites. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites } from '../102-parasitos/parasites.ts';
import { padded } from '../114-relleno-que-protege/filler.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '122'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Adapted to feasts by then. */
const START = CHANGE + 40_000;
/** Instructions of filler, besides the jump over them. */
const PAD = 12;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 3_000;
const REPEATS = 4;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** Those of experiment 112, but with 8 young in each victim instead of 20. */
const RULES = { fit: 0.5, death: 0.005, brood: 8, most: 20_000, learn: 0.1, aligned: true };
/** Young in each victim of the aggressive parasites of experiments 111 to 119. */
const STRONG = 20;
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
  /** Share of the first half, that has its own programs and may mix within itself, against the other, with one parent; null if it ends empty. */
  const contest = (first: Genome[], second: Genome[], mixes: boolean, sick: boolean, s: number, brood: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, ...(mixes ? { mixRate: 1, mixOnly: 'even' as const, mixAnywhere: 'side' as const } : {}) };
    // The same draw in both: programs match by position.
    const halves = [pickGenomes(first, EACH, new Rng(s)), pickGenomes(second, EACH, new Rng(s))];
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => halves[founder % 2][founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites({ ...RULES, brood }, Array.from({ length: FIRST }, () => halves[fate.below(2)][fate.below(EACH)]), fate);
    let killed = 0;
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (!sick) continue;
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
  const contests = (first: Genome[], second: Genome[], mixes: boolean, sick: boolean, brood = RULES.brood) => {
    if (first.length === 0) return null;
    const all = Array.from({ length: REPEATS }, (_, i) => contest(first, second, mixes, sick, seed * 10 + i, brood));
    if (all.some((c) => c.share === null)) return null;
    return { share: all.reduce((t, c) => t + c.share!, 0) / REPEATS, killed: all.reduce((t, c) => t + c.killed, 0) / REPEATS };
  };
  const rng = new Rng(seed + 3_000_000);
  const filler = () => Uint8Array.from({ length: PAD * 3 }, () => rng.below(256));
  const common = filler();
  const same = start.map((g) => padded(g, common));
  const varied = start.map((g) => padded(g, filler()));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: start.length,
    mixBare: contests(start, start, true, true), mixVaried: contests(varied, varied, true, true),
    variedSame: contests(varied, same, false, true), variedBare: contests(varied, start, false, true), healthyVaried: contests(varied, start, false, false),
    strongVariedSame: contests(varied, same, false, true, STRONG),
  }));
  renameSync(`${target}.tmp`, target);
}
