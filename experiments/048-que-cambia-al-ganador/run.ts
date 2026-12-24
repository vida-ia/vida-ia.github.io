/** Usage: run.ts SEED. Duels between two saved ages of one world of 045 or 047, with every kind of start. Skips it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import { watchedContest } from '../contest.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/048');
const target = `${out}/${seed}.json`;
const AT = [125, 250, 500, 1_000, 2_000, 3_000];
const REPEATS = 8;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const kept: string[][] = JSON.parse(readFileSync(path(`../../runs/0${Math.floor(seed / 1_000)}/${seed}-genomes.json`), 'utf8'));
  const [first, later] = [kept[0], kept[4]].map((genomes) => genomes.map(fromHex));
  const starts = [50, 600].flatMap((each) => [true, false].map((stocked) => {
    const duels = Array.from({ length: REPEATS }, (_, i) => watchedContest(config, seed * 10 + i, later, first, { each, stocked, at: AT }));
    const shares = AT.map((_, moment) => {
      const known = duels.map((d) => d[moment]).filter((s) => s !== null);
      return known.length ? known.reduce((sum, s) => sum + s, 0) / known.length : null;
    });
    return { each, stocked, shares };
  }));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, at: AT, starts }));
  renameSync(`${target}.tmp`, target);
}
