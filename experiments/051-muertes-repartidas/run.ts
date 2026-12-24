/** Usage: run.ts SEED. A third future for a world of experiment 050, with scattered deaths from tick 25,000 to 400,000. Skips it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { fromHex, toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { growthAlone, watchedContest } from '../contest.ts';
import { thinHalf } from '../disaster.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/051');
const target = `${out}/${seed}.json`;
const FIRST = 25_000;
/** Only for a quick check that the program works; the experiment uses 400,000. */
const LAST = Number(process.env.LAST ?? 400_000);
const EVERY = 500;
const repeat = <T>(count: number, once: (seed: number) => T) => Array.from({ length: count }, (_, i) => once(seed * 10 + i));

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const earlier = JSON.parse(readFileSync(path(`../../runs/050/${seed}-genomes.json`), 'utf8')) as Record<'first' | 'calm' | 'struck', string[]>;
  const world = stockedWorld(config, seed);
  const copy = () => world.organisms().map((o) => o.genome.slice());
  let deaths = 0;
  while (world.tick < LAST && world.organisms().length > 0) {
    if (world.tick === FIRST && copy().map(toHex).join() !== earlier.first.join()) throw new Error('not the world of experiment 050');
    if (world.tick >= FIRST && (world.tick - FIRST) % EVERY === 0) deaths += thinHalf(world);
    world.step();
  }
  const scattered = copy();
  const [first, calm, band] = [earlier.first, earlier.calm, earlier.struck].map((genomes) => genomes.map(fromHex));
  const duel = (rival: Genome[]) =>
    repeat(4, (s) => watchedContest(config, s, scattered, rival, { each: 600, stocked: false, at: [3_000] })[0]);
  const alive = scattered.length > 0;
  writeFileSync(`${out}/${seed}-genomes.json`, JSON.stringify(scattered.map(toHex)));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, last: LAST, births: world.totals.births, deaths, living: scattered.length,
    alone: alive ? repeat(8, (s) => growthAlone(config, s, scattered, { founders: 50, ticks: 100 })) : null,
    duels: alive ? { againstCalm: duel(calm), againstBand: duel(band), againstFirst: duel(first) } : null,
  }));
  renameSync(`${target}.tmp`, target);
}
