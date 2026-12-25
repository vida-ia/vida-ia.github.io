/** Usage: run.ts SEED. One past and four futures, one parent or mixing, in a constant world or a changing one. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/062');
const target = `${out}/${seed}.json`;
const FIRST = 25_000;
const LAST = 200_000;
/** Ticks between changes of food: feasts from 25,000, crumbs from 50,000 and so on, ending with feasts. */
const PERIOD = 25_000;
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

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** With rate 0 no random number is drawn, so the four futures share their past exactly. */
  const future = (mixRate: number, changing: boolean) => {
    const own = { ...base, mixRate: 0, mixAnywhere: true as const };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    let before = 0;
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === FIRST) {
        own.mixRate = mixRate;
        before = world.totals.births;
      }
      if (changing && world.tick >= FIRST && world.tick % PERIOD === 0) {
        Object.assign(own, (world.tick / PERIOD) % 2 === 1 ? FOOD.feasts : FOOD.crumbs);
      }
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return { last: world.organisms().map((o) => o.genome.slice()), births: world.totals.births - before };
  };
  /** Mean share of a in four full worlds with accidents, without mutation or mixing; null if some ends empty. */
  const duel = (a: Genome[], b: Genome[], food: keyof typeof FOOD) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let i = 0; i < REPEATS; i++) {
      const s = seed * 10 + i;
      const config = { ...withoutMutation(base), ...FOOD[food], founders: EACH * 2 };
      const groups = [a, b].map((group) => pickGenomes(group, EACH, new Rng(s)));
      const world = new World(config, s, []);
      scatter(world, config, (founder) => groups[founder % 2][founder >> 1]);
      const luck = new Rng(s + 1_000_000);
      while (world.tick < CONTEST && world.organisms().length > 0) {
        world.step();
        world.clear(() => luck.chance(ACCIDENT));
      }
      const living = world.organisms();
      if (living.length === 0) return null;
      total += living.filter((o) => o.founder % 2 === 0).length / living.length;
    }
    return total / REPEATS;
  };
  /** Share of 200 programs, or all if fewer, that cannot breed. */
  const sterile = (genomes: Genome[]) => {
    const sample = genomes.length ? pickGenomes(genomes, Math.min(200, genomes.length), new Rng(seed)) : [];
    return sample.length ? sample.filter((g) => !canBreed(g, base)).length / sample.length : null;
  };
  const world = (changing: boolean) => {
    const [plain, mixed] = [future(0, changing), future(1, changing)];
    const each = <T>(measure: (f: typeof plain) => T) => ({ plain: measure(plain), mixed: measure(mixed) });
    return {
      plain: plain.last,
      report: {
        births: each((f) => f.births), living: each((f) => f.last.length), sterile: each((f) => sterile(f.last)),
        mixedWins: { crumbs: duel(mixed.last, plain.last, 'crumbs'), feasts: duel(mixed.last, plain.last, 'feasts') },
      },
    };
  };
  const [constant, changing] = [world(false), world(true)];
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, constant: constant.report, changing: changing.report,
    control: duel(changing.plain, constant.plain, 'feasts'),
  }));
  renameSync(`${target}.tmp`, target);
}
