/** Usage: run.ts SEED [OUT]. One past and three futures whose food changes: one parent, mixing with anyone or mixing with the nearest; then they compete in pairs. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '094'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here, and the three futures part. */
const CHANGE = 25_000;
const LAST = CHANGE + 40_000;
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
  blind: { mixRate: 1, mixAnywhere: true },
  /** Every birth is mixed too, but with the living one the fewest steps away, as in experiment 093. */
  nearest: { mixRate: 1, mixAnywhere: 'nearest' },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** Without mixing no random number is drawn for it, so all the futures share their past exactly. */
  const future = (mixing: Partial<SimConfig>) => {
    const own: SimConfig = { ...base };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    const living = () => world.organisms().map((o) => o.genome.slice());
    let first: Genome[] = [];
    let before = 0;
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === CHANGE) {
        Object.assign(own, FOOD.feasts, mixing);
        first = living();
        before = world.totals.births;
      }
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return { first, last: living(), births: world.totals.births - before };
  };
  /** Share of a in a full world with feasts and accidents, without mutation or mixing; null if it ends empty. */
  const contest = (a: Genome[], b: Genome[], s: number) => {
    const config = { ...withoutMutation(base), ...FOOD.feasts, founders: EACH * 2 };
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
  const futures = Object.fromEntries(Object.entries(ARMS).map(([name, mixing]) => [name, future(mixing)]));
  const { plain, blind, nearest } = futures;
  /** Share of 200 programs, or all if fewer, that cannot breed. */
  const sterile = (genomes: Genome[]) => {
    const sample = genomes.length ? pickGenomes(genomes, Math.min(200, genomes.length), new Rng(seed)) : [];
    return sample.length ? sample.filter((g) => !canBreed(g, base)).length / sample.length : null;
  };
  const each = <T>(measure: (f: typeof plain) => T) => Object.fromEntries(Object.entries(futures).map(([name, f]) => [name, measure(f)]));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, births: each((f) => f.births), living: each((f) => f.last.length), sterile: each((f) => sterile(f.last)),
    length: each((f) => (f.last.length ? f.last.reduce((sum, g) => sum + g.length / 3, 0) / f.last.length : null)),
    duels: { nearestBlind: duel(nearest.last, blind.last), nearestPlain: duel(nearest.last, plain.last), blindPlain: duel(blind.last, plain.last), control: duel(plain.last, plain.first) },
  }));
  renameSync(`${target}.tmp`, target);
}
