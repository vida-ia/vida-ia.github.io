/**
 * Usage: run.ts SEED crumbs|feasts [CROSSING]. Evolves a world with crumbs in the west and the given food in the east,
 * then transplants. With a barrier (experiment 040) the results go to runs/040.
 */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, writeOrganisms } from '../../src/io/files.ts';
import { stockedWorld } from '../stocked.ts';
import { localAdvantage, sideBySide, transplant } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
const east = process.argv[3];
if (!Number.isInteger(seed) || (east !== 'crumbs' && east !== 'feasts')) throw new Error('usage: run.ts SEED crumbs|feasts [CROSSING]');
const crossing = process.argv[4] === undefined ? undefined : Number(process.argv[4]);
const out = path(crossing === undefined ? '../../runs/035' : '../../runs/040');
const name = `${seed}-${east}${crossing === undefined ? '' : `-${crossing}`}`;
const target = `${out}/${name}.json`;
const TICKS = 100_000;
const WATCHED = 20_000;
const REPLICATES = 6;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const baseline = loadConfig(path('../baseline.json'));
  const world = stockedWorld({ ...sideBySide(baseline, east), ...(crossing === undefined ? {} : { crossing }) }, seed);
  while (world.tick < TICKS - WATCHED) world.step();
  // Zone where each one was born, to know how many are born in another zone than their mother.
  let born = new Map(world.organisms().map((o) => [o.id, world.zoneOf(o.cell)]));
  let [births, crossed] = [0, 0];
  while (world.tick < TICKS) {
    world.step();
    const now = new Map<number, number>();
    for (const { id, parentId, cell } of world.organisms()) {
      const known = born.get(id);
      now.set(id, known ?? world.zoneOf(cell));
      if (known !== undefined || parentId === null) continue;
      const mother = born.get(parentId);
      if (mother === undefined) continue;
      births++;
      if (mother !== world.zoneOf(cell)) crossed++;
    }
    born = now;
  }
  writeOrganisms(`${out}/${name}.jsonl`, world);
  const from = (zone: number) => world.organisms().filter((o) => world.zoneOf(o.cell) === zone).map((o) => o.genome);
  const [west, other] = [from(0), from(1)];
  const runs = west.length === 0 || other.length === 0 ? [] : Array.from(
    { length: REPLICATES }, (_, i) => transplant(baseline, seed * 10 + i, west, other, 5_000),
  ).filter((r) => r !== null);
  const mean = (f: (r: (typeof runs)[number]) => number) => runs.reduce((sum, r) => sum + f(r), 0) / runs.length;
  const { eaten, stolen } = world.totals;
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, east, ...(crossing === undefined ? {} : { crossing }), population: [west.length, other.length], theft: stolen / (eaten + stolen), crossed: crossed / births,
    transplant: runs.length === 0 ? null
      : { crumbs: mean((r) => r.crumbs), feasts: mean((r) => r.feasts), advantage: mean(localAdvantage), runs: runs.length },
  }));
  renameSync(`${target}.tmp`, target);
}
