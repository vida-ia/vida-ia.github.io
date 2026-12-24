/** EXPLORATORY. Usage: trace.ts SEED TICKS. Saves the mutations that led to the commonest final genome. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { toHex } from '../../src/sim/genome.ts';
import { Genealogy } from '../lineage.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const [seed, ticks] = process.argv.slice(2).map(Number);
const world = stockedWorld(loadConfig(path('../baseline.json')), seed);
const genealogy = new Genealogy();
genealogy.observe(world);
const theft: number[] = [];
let before = { ...world.totals };
while (world.tick < ticks) {
  world.step();
  genealogy.observe(world);
  if (world.tick % 5000 === 0) {
    const stolen = world.totals.stolen - before.stolen;
    theft.push(Number((stolen / (world.totals.eaten - before.eaten + stolen)).toFixed(4)));
    before = { ...world.totals };
  }
}
const groups = Map.groupBy(world.organisms(), (o) => toHex(o.genome));
const [commonest] = [...groups.values()].sort((a, b) => b.length - a.length);
const steps = genealogy.lineage(commonest[0].id)
  .map(({ tick, genome }) => ({ tick, genome: toHex(genome) }))
  .filter((step, i, all) => i === 0 || step.genome !== all[i - 1].genome);
mkdirSync(path('../../runs/006'), { recursive: true });
writeFileSync(path(`../../runs/006/${seed}.json`), JSON.stringify({ seed, ticks, theft, steps }));
console.log(seed, 'mutations in lineage', steps.length - 1, 'theft per 5k ticks', theft.map((t) => (100 * t).toFixed(1)).join(' '));
