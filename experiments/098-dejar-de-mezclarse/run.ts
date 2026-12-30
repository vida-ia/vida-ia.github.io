/** Usage: run.ts SEED [OUT]. A population already adapted with one parent mixes for a while; then it goes on, stops mixing, or stops mixing and mutating; and each future competes with what it was. Skips it if done. */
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
const out = path(`../../runs/${process.argv[3] ?? '098'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Mixing starts here, once adapted to feasts. */
const START = CHANGE + 40_000;
/** The futures part here, after mixing for as long as in experiments 095 to 097. */
const PART = START + 40_000;
const LAST = PART + 20_000;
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
const ARMS: Record<string, { mixes: boolean; mutates: boolean }> = {
  going: { mixes: true, mutates: true },
  stopped: { mixes: false, mutates: true },
  /** Nothing new can appear: it only chooses among the programs that there are. */
  choosing: { mixes: false, mutates: false },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const future = ({ mixes, mutates }: (typeof ARMS)[string]) => {
    const own: SimConfig = { ...base };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    const living = () => world.organisms().map((o) => o.genome.slice());
    let unadapted: Genome[] = [];
    let start: Genome[] = [];
    let mixed: Genome[] = [];
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === CHANGE) {
        Object.assign(own, FOOD.feasts);
        unadapted = living();
      }
      if (world.tick === START) {
        Object.assign(own, MIXING);
        start = living();
      }
      if (world.tick === PART) {
        if (!mixes) own.mixRate = 0;
        if (!mutates) Object.assign(own, withoutMutation(own));
        mixed = living();
      }
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return { unadapted, start, mixed, last: living() };
  };
  /** Share of a in a full world with feasts and accidents, without mutation; null if it ends empty. */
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
  /** Share of 200 programs, or all if fewer, that cannot breed. */
  const sterile = (genomes: Genome[]) => {
    const sample = genomes.length ? pickGenomes(genomes, Math.min(200, genomes.length), new Rng(seed)) : [];
    return sample.length ? sample.filter((g) => !canBreed(g, base)).length / sample.length : null;
  };
  const futures = Object.fromEntries(Object.entries(ARMS).map(([name, arm]) => [name, future(arm)]));
  const { unadapted, start, mixed } = futures.going;
  if (Object.values(futures).some((f) => JSON.stringify([f.start, f.mixed]) !== JSON.stringify([start, mixed]))) throw new Error('the futures do not share their past');
  const each = <T>(measure: (genomes: Genome[]) => T) => ({ start: measure(start), mixed: measure(mixed), ...Object.fromEntries(Object.entries(futures).map(([name, f]) => [name, measure(f.last)])) });
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: each((g) => g.length), sterile: each(sterile), kinds: each((g) => new Set(g.map((one) => one.join())).size),
    duels: {
      control: duel(start, unadapted), mixed: duel(mixed, start), going: duel(futures.going.last, start),
      stopped: duel(futures.stopped.last, start), choosing: duel(futures.choosing.last, start),
    },
  }));
  renameSync(`${target}.tmp`, target);
}
