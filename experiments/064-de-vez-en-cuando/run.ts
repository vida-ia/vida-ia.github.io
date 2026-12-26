/** Usage: run.ts SEED. As experiment 063, with a third future that mixes one birth in ten. Skips it if done. */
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
const out = path('../../runs/064');
const target = `${out}/${seed}.json`;
const FIRST = 25_000;
/** Crumbs become feasts here, for good. */
const CHANGE = 100_000;
/** When the two futures meet, as long after the change as in experiment 062. */
const MEETING = CHANGE + 25_000;
/** Every how many ticks after the change a population is tested against its former self, and when to give up. */
const CHECK = 1_000;
/** Share of the births that mix in the new future. */
const SOMETIMES = 0.1;
const GIVE_UP = 50_000;
/** Share of the descendants that counts as beating the former self, twice in a row. */
const BEATEN = 0.9;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 600;
const CONTEST = 3_000;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** Mean share of a in some full worlds with feasts and accidents, without mutation or mixing; null if some ends empty. */
  const duel = (a: Genome[], b: Genome[], repeats: number) => {
    if (a.length === 0 || b.length === 0) return null;
    let total = 0;
    for (let i = 0; i < repeats; i++) {
      const s = seed * 10 + i;
      const config = { ...withoutMutation(base), ...FOOD.feasts, founders: EACH * 2 };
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
    return total / repeats;
  };
  /** With rate 0 no random number is drawn, so both futures share their past exactly. Duels do not touch the world. */
  const future = (mixRate: number) => {
    const own = { ...base, mixRate: 0, mixAnywhere: true as const };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    const living = () => world.organisms().map((o) => o.genome.slice());
    let [before, meeting]: Genome[][] = [[], []];
    let inARow = 0;
    let adapted: number | null = null;
    while (world.organisms().length > 0) {
      if (world.tick === FIRST) own.mixRate = mixRate;
      if (world.tick === CHANGE) {
        Object.assign(own, FOOD.feasts);
        before = living();
      }
      if (world.tick === MEETING) meeting = living();
      const since = world.tick - CHANGE;
      if (since > 0 && since % CHECK === 0 && adapted === null) {
        inARow = (duel(living(), before, 2) ?? 0) >= BEATEN ? inARow + 1 : 0;
        if (inARow === 2) adapted = since - CHECK;
      }
      if (world.tick >= MEETING && (adapted !== null || since >= GIVE_UP)) break;
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
    }
    return { before, meeting, adapted, survived: world.organisms().length > 0 };
  };
  /** Share of 200 programs, or all if fewer, that cannot breed. */
  const sterile = (genomes: Genome[]) => {
    const sample = genomes.length ? pickGenomes(genomes, Math.min(200, genomes.length), new Rng(seed)) : [];
    return sample.length ? sample.filter((g) => !canBreed(g, base)).length / sample.length : null;
  };
  const [plain, some, always] = [future(0), future(SOMETIMES), future(1)];
  const each = <T>(measure: (f: typeof plain) => T) => ({ plain: measure(plain), some: measure(some), always: measure(always) });
  const meet = (a: typeof plain, b: typeof plain) => ({ before: duel(a.before, b.before, 4), meeting: duel(a.meeting, b.meeting, 4) });
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, survived: each((f) => f.survived), adapted: each((f) => f.adapted),
    living: each((f) => f.meeting.length), sterile: each((f) => sterile(f.meeting)),
    someVersusPlain: meet(some, plain), someVersusAlways: meet(some, always), alwaysVersusPlain: meet(always, plain),
  }));
  renameSync(`${target}.tmp`, target);
}
