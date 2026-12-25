/** Usage: run.ts SEED. A new mixing population, and then the same mothers with sterile and fertile partners chosen at random. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter, stockedWorld } from '../stocked.ts';
import { canBreed } from './fertility.ts';
import { trio } from './pairs.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/058');
const target = `${out}/${seed}.json`;
const ONE_PARENT = 25_000;
const MIXED = 50_000;
const TOTAL = 1_200;
const WATCHED = 30_000;
const MOTHERS = 400;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base = loadConfig(path('../baseline.json'));
  const known = new Map<string, boolean>();
  const fertile = (genome: Genome) => {
    const key = toHex(genome);
    let answer = known.get(key);
    if (answer === undefined) known.set(key, answer = canBreed(genome, base));
    return answer;
  };
  // A new population, first with one parent and then used to mixing with those who breed.
  const own = { ...base, mixRate: 0, mixAnywhere: 'breeders' as const };
  const first = stockedWorld(own, seed);
  while (first.tick < MIXED && first.organisms().length > 0) {
    if (first.tick === ONE_PARENT) own.mixRate = 1;
    first.step();
  }
  const population = first.organisms().map((o) => o.genome);
  const working = population.filter(fertile);
  const save = (result: object) => {
    writeFileSync(`${target}.tmp`, JSON.stringify({ seed, population: population.length, working: working.length, ...result }));
    renameSync(`${target}.tmp`, target);
  };
  if (working.length === 0) save({ living: 0, sterile: 0 });
  else {
    // Only fertile programs start, nothing mutates, and any of the living can be a partner.
    const config = { ...withoutMutation(base), founders: TOTAL, mixRate: 1, mixAnywhere: true as const };
    const founders = pickGenomes(working, TOTAL, new Rng(seed));
    const world = new World(config, seed, []);
    scatter(world, config, (founder) => founders[founder]);
    // Programs seen having children near the end, to know whether the test accepts them.
    const parents = new Map<string, Genome>();
    world.observer = { ate() {}, attacked() {}, mixed(parent) {
      if (world.tick > WATCHED - 1_000 && parents.size < 200) parents.set(toHex(parent.genome), parent.genome);
    } };
    while (world.tick < WATCHED && world.organisms().length > 0) world.step();
    const living = world.organisms().map((o) => o.genome);
    const [can, cannot] = [living.filter(fertile), living.filter((g) => !fertile(g))];
    const counts = { living: living.length, sterile: cannot.length, births: world.totals.births, parents: parents.size, accepted: [...parents.values()].filter(fertile).length };
    if (can.length === 0 || cannot.length === 0) save(counts);
    else {
      const rng = new Rng(seed);
      const mothers = Array.from({ length: MOTHERS }, () => trio(can[rng.below(can.length)], cannot, can, rng));
      const bad = (genome: Genome) => (fertile(genome) ? 0 : 1);
      save({
        ...counts,
        // Per mother: sterile child with a sterile partner, with a fertile one, with the matched fertile one (null if none), and changes.
        mothers: mothers.map((t) => [bad(t.sterile), bad(t.fertile), t.matched && bad(t.matched), t.changedBySterile, t.changedByFertile]),
      });
    }
  }
}
