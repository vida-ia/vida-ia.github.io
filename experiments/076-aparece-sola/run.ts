/** Usage: run.ts SEED. One family where nobody chooses its partner at first and the number of candidates mutates: does choosing the most alike appear, and how far does it go? Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/076');
const target = `${out}/${seed}.json`;
/** Ticks of the past, all with one parent, as long as in experiments 071 and 072. */
const PAST = 65_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
/** Every organism starts with one candidate, which is no choice; a child in so many has one more or one fewer. */
const PLAIN = 1;
const CHANGE = 1 / 20;
/** The blind meet and pay the same, but keep one at random: what chance and the price do by themselves. */
const ARMS = {
  free: { cost: 0, blind: false },
  freeBlind: { cost: 0, blind: true },
  paid: { cost: 1, blind: false },
  paidBlind: { cost: 1, blind: true },
} as const;
/** When the numbers of candidates are written down. */
const SAMPLES = [1_000, 2_500, 5_000, 7_500, 10_000];

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000 };
  /** Runs a world with accidents after the calm. */
  const run = (world: World, luck: Rng, ticks: number, calm = 0) => {
    while (world.tick < ticks && world.organisms().length > 0) {
      world.step();
      if (world.tick > calm) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms();
  };
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  const past = run(stockedWorld(base, seed), new Rng(seed + 1_000_000), PAST, SETTLED).map((o) => o.genome.slice());
  const spread = ({ cost, blind }: (typeof ARMS)[keyof typeof ARMS]) => {
    const config: SimConfig = {
      ...base, mixRate: 1, mixAnywhere: true, mixAmong: PLAIN, mixCost: cost, amongRate: CHANGE, founders: EACH, ...(blind ? { mixBlind: true } : {}),
    };
    // The same founders in every version.
    const s = seeds(1);
    const world = new World(config, s, []);
    if (past.length) {
      const founders = pickGenomes(past, EACH, new Rng(s));
      scatter(world, config, (founder) => founders[founder]);
      for (const o of world.organisms()) o.among = PLAIN;
    }
    const luck = new Rng(s + 1_000_000);
    const course = SAMPLES.map((tick) => {
      const living = run(world, luck, tick);
      return living.length ? living.reduce((sum, o) => sum + o.among!, 0) / living.length : null;
    });
    /** How many of the living have each number of candidates, from one. */
    const counts: number[] = [];
    for (const { among } of world.organisms()) counts[among! - 1] = (counts[among! - 1] ?? 0) + 1;
    return { course, counts: Array.from(counts, (n) => n ?? 0), births: world.totals.births };
  };
  const result = { seed, past: past.length, ...Object.fromEntries(Object.entries(ARMS).map(([name, arm]) => [name, spread(arm)])) };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
