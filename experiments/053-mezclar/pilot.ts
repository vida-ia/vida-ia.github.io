/** Usage: pilot.ts SEED TICKS. What one mix does to a program, without looking at who wins: changes and living descendants. */
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { mix } from '../../src/sim/mixing.ts';
import { mutate } from '../../src/sim/mutation.ts';
import { Rng } from '../../src/sim/rng.ts';
import { stockedWorld } from '../stocked.ts';

const [seed, ticks] = process.argv.slice(2).map(Number);
const config = loadConfig(fileURLToPath(new URL('../baseline.json', import.meta.url)));
const world = stockedWorld(config, seed);
while (world.tick < ticks) world.step();
const rng = new Rng(seed);
const living = world.organisms();
const same = (a: Genome, b: Genome) => a.length === b.length && a.every((byte, i) => byte === b[i]);
const small = { ...withoutMutation(config), width: 24, height: 24, packetsPerTick: 14, founders: 4 };
/** Whether four copies in a small world with food leave at least twice as many. */
const works = (genome: Genome, s: number) => {
  const nursery = stockedWorld(small, s, genome);
  for (let i = 0; i < 150; i++) nursery.step();
  return nursery.organisms().length >= 8;
};
const count = { pairs: 0, differ: 0, changed: 0, parentWorks: 0, mixedWorks: 0, mutatedWorks: 0, tested: 0 };
while (count.pairs < 4_000) {
  const parent = living[rng.below(living.length)];
  const partner = world.organismAt(world.neighbour(parent.cell, 1 + rng.below(4)));
  if (!partner) continue;
  count.pairs++;
  if (!same(parent.genome, partner.genome)) count.differ++;
  const child = mix(parent.genome, partner.genome, rng);
  if (same(child, parent.genome)) continue;
  count.changed++;
  if (count.tested >= 300) continue;
  count.tested++;
  if (works(parent.genome, count.pairs)) count.parentWorks++;
  if (works(child, count.pairs)) count.mixedWorks++;
  let mutant = mutate(parent.genome, config, rng);
  while (same(mutant, parent.genome)) mutant = mutate(parent.genome, config, rng);
  if (works(mutant, count.pairs)) count.mutatedWorks++;
}
// Another world whose births always look for a partner: how many find one.
const mixing = stockedWorld({ ...config, mixRate: 1 }, seed + 50);
let mixed = 0;
mixing.observer = { ate: () => {}, attacked: () => {}, mixed: () => { mixed++; } };
while (mixing.tick < 25_000 && mixing.organisms().length > 0) mixing.step();
const found = { mixingLiving: mixing.organisms().length, mixedShare: mixed / mixing.totals.births, births: mixing.totals.births, calmBirths: world.totals.births };
console.log(JSON.stringify({ ...found, seed, ticks, living: living.length, full: living.length / world.food.length, ...count }));
