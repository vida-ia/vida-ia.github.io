/** Usage: run.ts SEED. One world with a calm future and one with scattered deaths, also stopped when as many have been born. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { growthAlone, watchedContest } from '../contest.ts';
import { thinHalf } from '../disaster.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/052');
const target = `${out}/${seed}.json`;
/** Only for a quick check that the program works; the experiment uses 25,000. */
const FIRST = Number(process.env.FIRST ?? 25_000);
const LAST = FIRST * 16;
const EVERY = 500;
const repeat = <T>(count: number, once: (seed: number) => T) => Array.from({ length: count }, (_, i) => once(seed * 10 + i));

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const calmWorld = stockedWorld(config, seed);
  const copy = (world: typeof calmWorld) => world.organisms().map((o) => o.genome.slice());
  while (calmWorld.tick < LAST && calmWorld.organisms().length > 0) calmWorld.step();
  const calm = copy(calmWorld);
  const births = calmWorld.totals.births;

  // The same seed repeats the same world up to the first deaths, so both futures share their past.
  const world = stockedWorld(config, seed);
  let sameTime: Genome[] | null = null;
  let sameBirths: Genome[] | null = null;
  let equalAt: number | null = null;
  let birthsAtLast: number | null = null;
  while (world.organisms().length > 0) {
    if (sameBirths === null && world.totals.births >= births) {
      sameBirths = copy(world);
      equalAt = world.tick;
    }
    if (world.tick === LAST) {
      sameTime = copy(world);
      birthsAtLast = world.totals.births;
    }
    if ((world.tick >= LAST && sameBirths !== null) || world.tick >= 2 * LAST) break;
    if (world.tick >= FIRST && (world.tick - FIRST) % EVERY === 0) thinHalf(world);
    world.step();
  }
  const alone = (genomes: Genome[] | null) => (genomes?.length ? repeat(8, (s) => growthAlone(config, s, genomes, { founders: 50, ticks: 100 })) : null);
  const duel = (genomes: Genome[] | null) =>
    (genomes?.length && calm.length ? repeat(4, (s) => watchedContest(config, s, genomes, calm, { each: 600, stocked: false, at: [3_000] })[0]) : null);
  const hex = (genomes: Genome[] | null) => genomes?.map(toHex) ?? null;
  writeFileSync(`${out}/${seed}-genomes.json`, JSON.stringify({ calm: hex(calm), sameTime: hex(sameTime), sameBirths: hex(sameBirths) }));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, first: FIRST, births, birthsAtLast, equalAt,
    alone: { calm: alone(calm), sameTime: alone(sameTime), sameBirths: alone(sameBirths) },
    duels: { sameTime: duel(sameTime), sameBirths: duel(sameBirths) },
  }));
  renameSync(`${target}.tmp`, target);
}
