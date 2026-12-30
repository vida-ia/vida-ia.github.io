/** Usage: run.ts SEED [OUT]. Two halves with the same adapted programs share a world; only one of them mixes. In some worlds a disease kills more those whose exact program is common; in others, anyone as often. Skips it if done. */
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
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '100'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** The population is adapted here, as in experiments 095 to 099. */
const START = CHANGE + 40_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 10_000;
const LOOKS = [2_000, 5_000, CONTEST];
const REPEATS = 2;
/** Added chance of dying in a tick for someone whose program everybody had; it falls in proportion to the share that has it. */
const DISEASE = 0.3;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  const own: SimConfig = { ...base };
  const world = stockedWorld(own, seed);
  const luck = new Rng(seed + 1_000_000);
  while (world.tick < START && world.organisms().length > 0) {
    if (world.tick === CHANGE) Object.assign(own, FOOD.feasts);
    world.step();
    if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
  }
  const start = world.organisms().map((o) => o.genome.slice());

  /** The even founders mix every birth among their own, the odd ones never, and all of them mutate. */
  /**
   * The disease is none, one that aims at common programs, or the list of the shares of the living that such a disease killed
   * in every tick of another contest: then it kills at that pace, but anyone.
   */
  const contest = (disease: 'none' | 'aims' | readonly number[], s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, mixRate: 1, mixAnywhere: 'side', mixOnly: 'even', founders: EACH * 2 };
    const same = pickGenomes(start, EACH, new Rng(s));
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => same[founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    /** Programs never change during a life, so each is written down once. */
    const names = new WeakMap<object, string>();
    const nameOf = (organism: { genome: Genome }) => {
      let name = names.get(organism);
      if (name === undefined) names.set(organism, (name = Buffer.from(organism.genome).toString('latin1')));
      return name;
    };
    const looks: { mixers: number; living: number; commonest: { mixers: number; plain: number } }[] = [];
    const pace: number[] = [];
    const sick = { mixers: 0, plain: 0 };
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      const living = arena.organisms();
      const count = new Map<string, number>();
      if (disease === 'aims') for (const o of living) count.set(nameOf(o), (count.get(nameOf(o)) ?? 0) + 1);
      let killed = 0;
      arena.clear((cell) => {
        if (chance.chance(ACCIDENT)) return true;
        if (disease === 'none') return false;
        const organism = arena.organismAt(cell)!;
        const dies = chance.chance(disease === 'aims' ? (DISEASE * count.get(nameOf(organism))!) / living.length : (disease[arena.tick - 1] ?? 0));
        if (dies) {
          sick[organism.founder % 2 === 0 ? 'mixers' : 'plain']++;
          killed++;
        }
        return dies;
      });
      pace.push(living.length ? killed / living.length : 0);
      if (LOOKS.includes(arena.tick)) {
        const left = arena.organisms();
        const top = (side: number) => {
          const tally = new Map<string, number>();
          for (const o of left) if (o.founder % 2 === side) tally.set(nameOf(o), (tally.get(nameOf(o)) ?? 0) + 1);
          return Math.max(0, ...tally.values());
        };
        looks.push({ mixers: left.filter((o) => o.founder % 2 === 0).length, living: left.length, commonest: { mixers: top(0), plain: top(1) } });
      }
    }
    return { looks, sick, pace };
  };
  const contests = start.length === 0 ? null : Array.from({ length: REPEATS }, (_, i) => {
    const aimed = contest('aims', seed * 10 + i);
    const played = { healthy: contest('none', seed * 10 + i), blind: contest(aimed.pace, seed * 10 + i), aimed };
    return Object.fromEntries(Object.entries(played).map(([name, { looks, sick }]) => [name, { looks, sick }]));
  });
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: start.length, contests }));
  renameSync(`${target}.tmp`, target);
}
