/** Usage: run.ts SEED [OUT]. A population already adapted with one parent goes on like that or starts mixing; then each competes with what it was. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '095'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** The futures part here, once adapted to feasts. */
const PART = CHANGE + 40_000;
const EARLY = PART + 5_000;
const LAST = PART + 40_000;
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
  mixed: { mixRate: 1, mixAnywhere: true },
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
    let unadapted: Genome[] = [];
    let start: Genome[] = [];
    let early: Genome[] = [];
    let before = 0;
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === CHANGE) {
        Object.assign(own, FOOD.feasts);
        unadapted = living();
      }
      if (world.tick === PART) {
        Object.assign(own, mixing);
        start = living();
        before = world.totals.births;
      }
      if (world.tick === EARLY) early = living();
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return { unadapted, start, early, last: living(), births: world.totals.births - before };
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
  const { plain, mixed } = futures;
  /** Both futures share this: a population adapted with one parent. */
  const start = plain.start;
  if (JSON.stringify(start) !== JSON.stringify(mixed.start)) throw new Error('the futures do not share their past');
  const fertile = (genomes: Genome[]) => genomes.filter((g) => canBreed(g, base));
  /** Share of 200 programs, or all if fewer, that cannot breed. */
  const sterile = (genomes: Genome[]) => {
    const sample = genomes.length ? pickGenomes(genomes, Math.min(200, genomes.length), new Rng(seed)) : [];
    return sample.length ? sample.filter((g) => !canBreed(g, base)).length / sample.length : null;
  };
  const each = <T>(measure: (f: typeof plain) => T) => Object.fromEntries(Object.entries(futures).map(([name, f]) => [name, measure(f)]));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, births: each((f) => f.births), living: each((f) => f.last.length), sterile: { start: sterile(start), ...each((f) => sterile(f.last)) },
    length: each((f) => (f.last.length ? f.last.reduce((sum, g) => sum + g.length / 3, 0) / f.last.length : null)),
    duels: {
      control: duel(start, plain.unadapted), mixedStart: duel(mixed.last, start), plainStart: duel(plain.last, start), mixedPlain: duel(mixed.last, plain.last),
      mixedEarly: duel(mixed.early, start), plainEarly: duel(plain.early, start), fertileStart: duel(fertile(mixed.last), fertile(start)),
    },
  }));
  renameSync(`${target}.tmp`, target);
}
