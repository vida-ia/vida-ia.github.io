/** Usage: run.ts SEED [OUT]. An adapted population lives with aggressive parasites, with one parent or mixing every birth. Do parasites enter more easily the programs of their own time, of the past or of the future? As a control, parasites that enter and breed but kill nobody. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites, within } from '../102-parasitos/parasites.ts';


const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '127'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** Adapted to feasts by then. */
const START = CHANGE + 40_000;
/** Length of each of the four futures. */
const FUTURE = 20_000;
/** The growth of experiment 124 is mostly over by then. */
const FROM = 10_000;
/** Ticks between samples. */
const EVERY = 250;
/** Programs and parasites in a sample, and pairs that measure one against the other. */
const SAMPLE = 200;
const PAIRS = 1_000;
/** Ticks from the time of the parasites to the time of the programs. */
const LAGS = [-5_000, -2_000, -1_000, -500, -250, 0, 250, 500, 1_000, 2_000, 5_000];
/** Instructions in which a pair may differ and still count: beyond them the chance of entering is under one in a thousand. */
const FAR = 9;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** The parasites of experiment 112. */
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000, learn: 0.1, aligned: true };
/** With this step no program pays more than the least. */
const NO_STEP = 256;
const FIRST = 100;
/** Chance that a parasite comes from outside in a tick. */
const ARRIVAL = 0.05;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const living = (world: World) => world.organisms().map((o) => o.genome.slice());

  const own: SimConfig = { ...base };
  const past = stockedWorld(own, seed);
  const luck = new Rng(seed + 1_000_000);
  while (past.tick < START && past.organisms().length > 0) {
    if (past.tick === CHANGE) Object.assign(own, FOOD.feasts);
    past.step();
    if (past.tick > SETTLED) past.clear(() => luck.chance(ACCIDENT));
  }
  const start = living(past);

  /** A new full world with the same adapted programs in the same places; all of them mutate. */
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const future = (mixes: boolean, harmless = false) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, founders: EACH * 2, upkeepStep: NO_STEP, ...(mixes ? { mixRate: 1, mixAnywhere: true as const } : {}) };
    if (start.length === 0) return null;
    const founders = pickGenomes(start, EACH * 2, new Rng(seed + 3_000_000));
    const world = new World(config, seed + 4_000_000, []);
    scatter(world, config, (founder) => founders[founder]);
    const chance = new Rng(seed + 5_000_000);
    const fate = new Rng(seed + 2_000_000);
    const parasites = new Parasites(RULES, Array.from({ length: FIRST }, () => founders[fate.below(founders.length)]), fate);
    let killed = 0;
    const draw = new Rng(seed + 6_000_000);
    const samples: { programs: Genome[]; keys: Genome[] }[] = [];
    const look = () => {
      const now = living(world);
      if (now.length === 0 || parasites.keys.length === 0) return;
      const some = (from: readonly Genome[]) => Array.from({ length: SAMPLE }, () => from[draw.below(from.length)]);
      samples.push({ programs: some(now), keys: some(parasites.keys) });
    };
    while (world.tick < FUTURE && world.organisms().length > 0) {
      world.step();
      world.clear(() => chance.chance(ACCIDENT));
      const now = world.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => world.organismAt(cell)?.genome ?? null);
      if (!harmless) world.clear((cell) => dead.has(cell));
      killed += dead.size;
      if (world.tick >= FROM && world.tick % EVERY === 0) look();
    }
    if (samples.length <= (FUTURE - FROM) / EVERY) return null;
    /** Mean chance that a parasite of one time enters a program of another. */
    const enters = (keys: Genome[], programs: Genome[]) => {
      let total = 0;
      for (let i = 0; i < PAIRS; i++) {
        const [key, program] = [keys[draw.below(SAMPLE)], programs[draw.below(SAMPLE)]];
        for (let d = 0; d <= FAR; d++) if (within(program, key, d)) { total += RULES.fit ** d; break; }
      }
      return total / PAIRS;
    };
    const lags = LAGS.map((lag) => {
      const shift = lag / EVERY;
      return mean(samples.flatMap((s, t) => (samples[t + shift] ? [enters(s.keys, samples[t + shift].programs)] : [])));
    });
    const last = living(world);
    return { lags, killed, parasites: parasites.keys.length, living: last.length, length: mean(last.map((g) => g.length / 3)) };
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: start.length, one: future(false), mixed: future(true), harmless: future(false, true) }));
  renameSync(`${target}.tmp`, target);
}
