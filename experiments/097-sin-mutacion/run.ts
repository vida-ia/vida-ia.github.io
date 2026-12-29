/** Usage: run.ts SEED [OUT]. A population already adapted with one parent starts mixing, with mutation or without it, or only stops mutating; then each future competes with what it was. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '097'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** The futures part here, once adapted to feasts. */
const START = CHANGE + 40_000;
const LAST = START + 40_000;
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
const MIXING: Partial<SimConfig> = { mixRate: 1, mixAnywhere: true };
const ARMS: Record<string, { mixing: Partial<SimConfig>; mutates: boolean }> = {
  mutating: { mixing: MIXING, mutates: true },
  still: { mixing: MIXING, mutates: false },
  plainStill: { mixing: {}, mutates: false },
};
/** In a duel both sides breed alone, or every child has a partner from its own side, so the sides never share genes. */
const ALONE: Partial<SimConfig> = {};
const AMONG_OWN: Partial<SimConfig> = { mixRate: 1, mixAnywhere: 'side' };

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const future = ({ mixing, mutates }: (typeof ARMS)[string]) => {
    const own: SimConfig = { ...base };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    const living = () => world.organisms().map((o) => o.genome.slice());
    let unadapted: Genome[] = [];
    let start: Genome[] = [];
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === CHANGE) {
        Object.assign(own, FOOD.feasts);
        unadapted = living();
      }
      if (world.tick === START) {
        Object.assign(own, mixing, mutates ? {} : withoutMutation(own));
        start = living();
      }
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return { unadapted, start, last: living() };
  };
  /** Share of a in a full world with feasts and accidents, without mutation; null if it ends empty. */
  const contest = (a: Genome[], b: Genome[], breeding: Partial<SimConfig>, s: number) => {
    const config = { ...withoutMutation(base), ...FOOD.feasts, ...breeding, founders: EACH * 2 };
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
  const duel = (a: Genome[], b: Genome[], breeding: Partial<SimConfig>) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let i = 0; i < REPEATS; i++) {
      const [there, back] = [contest(a, b, breeding, seed * 10 + i), contest(b, a, breeding, seed * 10 + i)];
      if (there === null || back === null) return null;
      total += (there + 1 - back) / 2;
    }
    return total / REPEATS;
  };
  /** Share of 200 programs, or all if fewer, that cannot breed. */
  const sterile = (genomes: Genome[]) => {
    const sample = genomes.length ? pickGenomes(genomes, Math.min(200, genomes.length), new Rng(seed)) : [];
    return sample.length ? sample.filter((g) => !canBreed(g, base)).length / sample.length : null;
  };
  const futures = Object.fromEntries(Object.entries(ARMS).map(([name, arm]) => [name, future(arm)]));
  const { start, unadapted } = futures.mutating;
  if (Object.values(futures).some((f) => JSON.stringify(f.start) !== JSON.stringify(start))) throw new Error('the futures do not share their past');
  const each = <T>(measure: (genomes: Genome[]) => T) => ({ start: measure(start), ...Object.fromEntries(Object.entries(futures).map(([name, f]) => [name, measure(f.last)])) });
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: each((g) => g.length), sterile: each(sterile), kinds: each((g) => new Set(g.map((one) => one.join())).size),
    duels: {
      control: duel(start, unadapted, ALONE), mutating: duel(futures.mutating.last, start, ALONE), still: duel(futures.still.last, start, ALONE),
      plainStill: duel(futures.plainStill.last, start, ALONE), stillMixing: duel(futures.still.last, start, AMONG_OWN),
    },
  }));
  renameSync(`${target}.tmp`, target);
}
