/** Usage: run.ts SEED. One world up to tick 25,000 and two futures of it up to 400,000, one of them with disasters. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { growthAlone, watchedContest } from '../contest.ts';
import { clearHalf } from '../disaster.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/050');
const target = `${out}/${seed}.json`;
/** Only for a quick check that the program works; the experiment uses 25,000. */
const FIRST = Number(process.env.FIRST ?? 25_000);
const LAST = FIRST * 16;
const EVERY = 500;
const repeat = <T>(count: number, once: (seed: number) => T) => Array.from({ length: count }, (_, i) => once(seed * 10 + i));

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  // The same seed repeats the same world up to the first disaster, so both futures share their past.
  const future = (disasters: boolean) => {
    const world = stockedWorld(config, seed);
    const copy = () => world.organisms().map((o) => o.genome.slice());
    let first: Genome[] = [];
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === FIRST) first = copy();
      if (disasters && world.tick >= FIRST && (world.tick - FIRST) % EVERY === 0) clearHalf(world);
      world.step();
    }
    return { first, last: copy(), births: world.totals.births };
  };
  const [calm, struck] = [future(false), future(true)];
  const kept = { first: calm.first, calm: calm.last, struck: struck.last };
  if (kept.first.map(toHex).join() !== struck.first.map(toHex).join()) throw new Error('the futures do not share their past');
  const alive = Object.values(kept).every((genomes) => genomes.length > 0);
  const alone = (genomes: Genome[]) => repeat(8, (s) => growthAlone(config, s, genomes, { founders: 50, ticks: 100 }));
  const duel = (a: Genome[], b: Genome[]) =>
    repeat(4, (s) => watchedContest(config, s, a, b, { each: 600, stocked: false, at: [3_000] })[0]);
  const hex = (genomes: Genome[]) => genomes.map(toHex);
  writeFileSync(`${out}/${seed}-genomes.json`, JSON.stringify({ first: hex(kept.first), calm: hex(kept.calm), struck: hex(kept.struck) }));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, first: FIRST, births: { calm: calm.births, struck: struck.births },
    living: { first: kept.first.length, calm: kept.calm.length, struck: kept.struck.length },
    alone: alive ? { first: alone(kept.first), calm: alone(kept.calm), struck: alone(kept.struck) } : null,
    duels: alive ? {
      calmAgainstStruck: duel(kept.calm, kept.struck), calmAgainstFirst: duel(kept.calm, kept.first), struckAgainstFirst: duel(kept.struck, kept.first),
    } : null,
  }));
  renameSync(`${target}.tmp`, target);
}
