/** Usage: pilot.ts SEED. On a population outside the experiment: do programs seen having children pass the test, and what does it cost? */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { fromHex, toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter } from '../stocked.ts';
import { sterilised } from '../056-invasion-esteril/sterile.ts';
import { canBreed } from './fertility.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
const config = { ...withoutMutation(loadConfig(path('../baseline.json'))), founders: 1_200 };
const saved = (JSON.parse(readFileSync(path(`../../runs/055/${seed}-genomes.json`), 'utf8')) as { breeders: string[] }).breeders.map(fromHex);
const founders = pickGenomes(saved, 1_200, new Rng(seed));
const world = new World(config, seed, []);
scatter(world, config, (i) => founders[i]);
let last = Math.max(...world.organisms().map((o) => o.id));
const bred = new Map<string, Genome>();
const known = new Map(world.organisms().map((o) => [o.id, o]));
while (world.tick < 1_000) {
  world.step();
  for (const o of world.organisms()) {
    if (o.id <= last) continue;
    known.set(o.id, o);
    const parent = known.get(o.parentId!);
    if (parent) bred.set(toHex(parent.genome), parent.genome);
  }
  last = world.organisms().reduce((m, o) => Math.max(m, o.id), last);
}
const sample = [...bred.values()].slice(0, 300);
const rate = (list: Genome[], tries: number) => list.filter((g) => canBreed(g, config, tries)).length / list.length;
const start = performance.now();
const out = { seed, births: world.totals.births, distinct: bred.size, bred1: rate(sample, 1), bred3: rate(sample, 3), bred8: rate(sample, 8), founders3: rate(founders.slice(0, 300), 3), sterilised3: rate(sample.slice(0, 100).map(sterilised), 3) };
console.log(JSON.stringify({ ...out, seconds: (performance.now() - start) / 1000 }));
