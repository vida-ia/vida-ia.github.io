/** Usage: run.ts SEED [OUT]. An adapted population with one parent goes on without parasites, with parasites that evolve, or with deaths at the same pace that fall on anyone; then each future competes with what it was, in a healthy world, and the one with parasites also in a world with them. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { Parasites } from '../102-parasitos/parasites.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '111'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** The futures part here, once adapted to feasts. */
const START = CHANGE + 40_000;
const LAST = START + 20_000;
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
/** The parasites of experiment 102. */
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000, learn: 0.1 };
const FIRST = 100;
/** Chance that a parasite comes from outside in a tick. */
const ARRIVAL = 0.05;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /**
   * After the common past come no deaths but accidents, parasites, or the shares of the living that parasites killed in every tick
   * of another future, now at random.
   */
  const future = (enemy: 'none' | 'parasites' | readonly number[]) => {
    const own: SimConfig = { ...base };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    const fate = new Rng(seed + 2_000_000);
    const living = () => world.organisms().map((o) => o.genome.slice());
    let unadapted: Genome[] = [];
    let start: Genome[] = [];
    let parasites: Parasites | null = null;
    const pace: number[] = [];
    let killed = 0;
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === CHANGE) {
        Object.assign(own, FOOD.feasts);
        unadapted = living();
      }
      if (world.tick === START) {
        start = living();
        if (enemy === 'parasites') parasites = new Parasites(RULES, Array.from({ length: FIRST }, () => start[fate.below(start.length)]), fate);
      }
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
      if (world.tick <= START || enemy === 'none') continue;
      const now = world.organisms();
      if (parasites) {
        if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
        const dead = parasites.step(own.width * own.height, (cell) => world.organismAt(cell)?.genome ?? null);
        world.clear((cell) => dead.has(cell));
        pace.push(now.length ? dead.size / now.length : 0);
        killed += dead.size;
      } else if (typeof enemy !== 'string') {
        const share = enemy[world.tick - START - 1] ?? 0;
        world.clear((cell) => {
          const dies = world.organismAt(cell) !== null && fate.chance(share);
          if (dies) killed++;
          return dies;
        });
      }
    }
    return { unadapted, start, last: living(), pace, killed, births: world.totals.births };
  };
  /** Share of a in a full world with feasts and accidents, without parasites or mutation, or with both; null if it ends empty. The first parasites know both sides equally. */
  const contest = (a: Genome[], b: Genome[], s: number, sick: boolean) => {
    const config = { ...(sick ? base : withoutMutation(base)), ...FOOD.feasts, founders: EACH * 2 };
    const groups = [a, b].map((group) => pickGenomes(group, EACH, new Rng(s)));
    const arena = new World(config, s, []);
    scatter(arena, config, (founder) => groups[founder % 2][founder >> 1]);
    const chance = new Rng(s + 1_000_000);
    const fate = new Rng(s + 2_000_000);
    const parasites = new Parasites(RULES, Array.from({ length: FIRST }, (_, i) => groups[i % 2][fate.below(EACH)]), fate);
    while (arena.tick < CONTEST && arena.organisms().length > 0) {
      arena.step();
      arena.clear(() => chance.chance(ACCIDENT));
      if (!sick) continue;
      const now = arena.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(now[fate.below(now.length)].genome);
      const dead = parasites.step(config.width * config.height, (cell) => arena.organismAt(cell)?.genome ?? null);
      arena.clear((cell) => dead.has(cell));
    }
    const left = arena.organisms();
    return left.length ? left.filter((o) => o.founder % 2 === 0).length / left.length : null;
  };
  /** Mean share of a, with the sides changed half of the times; null if some world ends empty. */
  const duel = (a: Genome[], b: Genome[], sick = false) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let i = 0; i < REPEATS; i++) {
      const [there, back] = [contest(a, b, seed * 10 + i, sick), contest(b, a, seed * 10 + i, sick)];
      if (there === null || back === null) return null;
      total += (there + 1 - back) / 2;
    }
    return total / REPEATS;
  };
  const parasites = future('parasites');
  const futures = { none: future('none'), parasites, blind: future(parasites.pace) };
  const { start, unadapted } = parasites;
  if (Object.values(futures).some((f) => JSON.stringify(f.start) !== JSON.stringify(start))) throw new Error('the futures do not share their past');
  const each = <T>(measure: (genomes: Genome[]) => T) => ({ start: measure(start), ...Object.fromEntries(Object.entries(futures).map(([name, f]) => [name, measure(f.last)])) });
  const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: each((g) => g.length), instructions: each((g) => mean(g.map((one) => one.length / 3))), kinds: each((g) => new Set(g.map((one) => one.join())).size),
    killed: { parasites: futures.parasites.killed, blind: futures.blind.killed },
    duels: {
      control: duel(start, unadapted), none: duel(futures.none.last, start), parasites: duel(futures.parasites.last, start), blind: duel(futures.blind.last, start),
      parasitesNone: duel(futures.parasites.last, futures.none.last), parasitesBlind: duel(futures.parasites.last, futures.blind.last), parasitesSick: duel(futures.parasites.last, start, true),
    },
  }));
  renameSync(`${target}.tmp`, target);
}
