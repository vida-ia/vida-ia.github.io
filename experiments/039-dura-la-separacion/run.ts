/** Usage: run.ts SEED. Repeats a mixed world of 035 or 036 up to tick 200,000 and transplants again; skips it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { stockedWorld } from '../stocked.ts';
import { localAdvantage, sideBySide, transplant } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/039');
const target = `${out}/${seed}.json`;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const baseline = loadConfig(path('../baseline.json'));
  const world = stockedWorld(sideBySide(baseline, 'feasts'), seed);
  while (world.tick < 100_000) world.step();
  const known = readOrganisms(path(`../../runs/035/${seed}-feasts.jsonl`));
  const same = known.length === world.organisms().length
    && world.organisms().every((o, i) => o.id === known[i].id && o.cell === known[i].cell && o.energy === known[i].energy);
  if (!same) throw new Error(`world ${seed} is not the recorded one`);
  while (world.tick < 200_000) world.step();
  const from = (zone: number) => world.organisms().filter((o) => world.zoneOf(o.cell) === zone).map((o) => o.genome);
  const runs = Array.from({ length: 6 }, (_, i) => transplant(baseline, seed * 10 + i, from(0), from(1), 5_000))
    .filter((r) => r !== null);
  const mean = (f: (r: (typeof runs)[number]) => number) => runs.reduce((sum, r) => sum + f(r), 0) / runs.length;
  const before = JSON.parse(readFileSync(path(`../../runs/035/${seed}-feasts.json`), 'utf8')).transplant.advantage;
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, before, after: mean(localAdvantage), crumbs: mean((r) => r.crumbs), feasts: mean((r) => r.feasts), runs: runs.length,
  }));
  renameSync(`${target}.tmp`, target);
}
