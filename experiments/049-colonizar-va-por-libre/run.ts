/** Usage: run.ts SEED. One normal world up to tick 400,000; then its ages grow alone and the last competes with the first. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { growthAlone, watchedContest } from '../contest.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/049');
const target = `${out}/${seed}.json`;
/** Only for a quick check that the program works; the experiment uses 25,000. */
const FIRST = Number(process.env.FIRST ?? 25_000);
const AGES = Array.from({ length: 5 }, (_, i) => FIRST * 2 ** i);
const repeat = <T>(count: number, once: (seed: number) => T) => Array.from({ length: count }, (_, i) => once(seed * 10 + i));

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const world = stockedWorld(config, seed);
  const kept: Genome[][] = AGES.map((age) => {
    while (world.tick < age && world.organisms().length > 0) world.step();
    return world.organisms().map((o) => o.genome.slice());
  });
  const alive = kept.every((genomes) => genomes.length > 0);
  const duel = (count: number, each: number, stocked: boolean, tick: number) =>
    repeat(count, (s) => watchedContest(config, s, kept[4], kept[0], { each, stocked, at: [tick] })[0]);
  writeFileSync(`${out}/${seed}-genomes.json`, JSON.stringify(kept.map((genomes) => genomes.map(toHex))));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, ages: AGES,
    alone: alive ? kept.map((genomes) => repeat(8, (s) => growthAlone(config, s, genomes, { founders: 50, ticks: 100 }))) : null,
    full: alive ? duel(4, 600, false, 3_000) : null,
    few: alive ? duel(8, 50, true, 100) : null,
  }));
  renameSync(`${target}.tmp`, target);
}
