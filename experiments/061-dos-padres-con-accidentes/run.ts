/** Usage: run.ts SEED. A world with accidents and two futures, one parent or mixing with anyone, that then compete. Skips it if done. */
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
const out = path('../../runs/061');
const target = `${out}/${seed}.json`;
const FIRST = 25_000;
const LAST = 200_000;
/** Chance of dying by accident in each tick, once the ancestors have settled. */
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 3_000;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base = loadConfig(path('../baseline.json'));
  /** With rate 0 no random number is drawn, so both futures share their past exactly. */
  const future = (mixRate: number) => {
    const own = { ...base, mixRate: 0, mixAnywhere: true as const };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    let first: Genome[] = [];
    let before = 0;
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === FIRST) {
        own.mixRate = mixRate;
        first = world.organisms().map((o) => o.genome.slice());
        before = world.totals.births;
      }
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return { first, last: world.organisms().map((o) => o.genome.slice()), births: world.totals.births - before };
  };
  /** Mean share of a in four full worlds with the same accidents, without mutation or mixing; null if some ends empty. */
  const duel = (a: Genome[], b: Genome[]) => {
    if (a.length === 0 || b.length === 0) return null;
    const shares = [0, 1, 2, 3].map((i) => {
      const s = seed * 10 + i;
      const config = { ...withoutMutation(base), founders: EACH * 2 };
      const groups = [a, b].map((group) => pickGenomes(group, EACH, new Rng(s)));
      const world = new World(config, s, []);
      scatter(world, config, (founder) => groups[founder % 2][founder >> 1]);
      const luck = new Rng(s + 1_000_000);
      while (world.tick < CONTEST && world.organisms().length > 0) {
        world.step();
        world.clear(() => luck.chance(ACCIDENT));
      }
      const living = world.organisms();
      return living.length ? living.filter((o) => o.founder % 2 === 0).length / living.length : null;
    });
    return shares.includes(null) ? null : (shares as number[]).reduce((sum, x) => sum + x, 0) / 4;
  };
  const [plain, mixed] = [future(0), future(1)];
  /** Share of 200 programs, or all if fewer, that cannot breed. */
  const sterile = (genomes: Genome[]) => {
    const sample = genomes.length ? pickGenomes(genomes, Math.min(200, genomes.length), new Rng(seed)) : [];
    return sample.length ? sample.filter((g) => !canBreed(g, base)).length / sample.length : null;
  };
  const each = <T>(measure: (f: typeof plain) => T) => ({ plain: measure(plain), mixed: measure(mixed) });
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, births: each((f) => f.births), living: each((f) => f.last.length), sterile: each((f) => sterile(f.last)),
    duels: { mixedVersusPlain: duel(mixed.last, plain.last), control: duel(plain.last, plain.first) },
  }));
  renameSync(`${target}.tmp`, target);
}
