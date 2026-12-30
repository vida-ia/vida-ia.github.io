/** Usage: run.ts SEED [OUT]. The habit of mixing can appear by mutation among parasites that evolve, in a population made of the third of the programs most like the commonest, or of a third at random. As a control, the habit is only a mark. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { stockedWorld } from '../stocked.ts';
import { differences, Parasites } from '../102-parasitos/parasites.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '107'}`);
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
const REPEATS = 4;
const FIRST = 100;
/** Chance that a child is born with the habit that its mother does not have. */
const SWITCH = 1 / 1_000;
/** Chance that a parasite comes from outside in a tick, so that they can return. */
const ARRIVAL = 0.05;
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000 };
const LEARN = 0.1;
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

  const tally = new Map<string, { genome: Genome; count: number }>();
  for (const genome of start) {
    const seen = tally.get(genome.join());
    if (seen) seen.count++;
    else tally.set(genome.join(), { genome, count: 1 });
  }
  /** Different programs, from the most to the least like the commonest; the first ones if tied. */
  const commonest = [...tally.values()].reduce<{ genome: Genome; count: number } | null>((best, one) => (best && best.count >= one.count ? best : one), null);
  const programs = [...tally.values()].map(({ genome }) => ({ genome, away: differences(genome, commonest!.genome) })).sort((a, b) => a.away - b.away).map(({ genome }) => genome);
  const third = Math.ceil(programs.length / 3);
  /** That third of the programs in a random order: those most like the commonest, or any. */
  const group = (kin: boolean, rng: Rng) => {
    const pool = kin ? programs.slice(0, third) : [...programs];
    for (let i = 0; i < third; i++) {
      const j = i + rng.below(pool.length - i);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, third);
  };
  /** Mean differences between two of a group. */
  const apart = (genomes: Genome[]) => {
    let sum = 0;
    for (const a of genomes) for (const b of genomes) sum += differences(a, b);
    return sum / genomes.length ** 2;
  };

  /**
   * An even founder number is the habit of mixing every birth with others that have it, or only a mark; an odd one, that of having
   * one parent. All start with an odd one.
   */
  const contest = (kind: 'mix' | 'marked', kin: boolean, s: number) => {
    const config: SimConfig = { ...base, ...FOOD.feasts, ...(kind === 'marked' ? {} : { mixRate: 1, mixAnywhere: 'side', mixOnly: 'even' }), switchRate: SWITCH, founders: EACH * 2 };
    const chosen = group(kin, new Rng(s));
    /** Every program has the same number of copies, or one more. */
    const same = Array.from({ length: EACH }, (_, i) => chosen[i % chosen.length]);
    const arena = new World(config, s, []);
    for (let i = 0; i < config.founders;) {
      const cell = arena.rng.below(arena.food.length);
      if (arena.organismAt(cell)) continue;
      arena.place(same[i >> 1], cell, config.founderEnergy, 2 * i + 1);
      i++;
    }
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const strangers = () => same[fate.below(EACH)];
    const parasites = new Parasites({ ...RULES, learn: LEARN }, Array.from({ length: FIRST }, strangers), fate);
    const looks: { mixers: number; living: number; parasites: number }[] = [];
    const killed = { mixers: 0, plain: 0 };
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      const living = arena.organisms();
      if (living.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(living[fate.below(living.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
      for (const cell of dead) killed[arena.organismAt(cell)!.founder % 2 === 0 ? 'mixers' : 'plain']++;
      if (dead.size > 0) arena.clear((cell) => dead.has(cell));
      if (LOOKS.includes(arena.tick)) {
        const left = arena.organisms();
        looks.push({ mixers: left.filter((o) => o.founder % 2 === 0).length, living: left.length, parasites: parasites.keys.length });
      }
    }
    return { looks, killed, apart: apart(chosen) };
  };
  const contests = start.length === 0 ? null : Array.from({ length: REPEATS }, (_, i) => ({
    mix: contest('mix', false, seed * 10 + i), marked: contest('marked', false, seed * 10 + i),
    mixKin: contest('mix', true, seed * 10 + i), markedKin: contest('marked', true, seed * 10 + i),
  }));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, start: start.length, programs: programs.length, contests }));
  renameSync(`${target}.tmp`, target);
}
