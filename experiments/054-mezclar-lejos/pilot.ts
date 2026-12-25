/** Usage: pilot.ts SEED. Whether a world survives when every birth mixes with anyone, and how many births mix. Nobody competes. */
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { stockedWorld } from '../stocked.ts';

const seed = Number(process.argv[2]);
const own = { ...loadConfig(fileURLToPath(new URL('../baseline.json', import.meta.url))), mixRate: 0, mixAnywhere: true as const };
const world = stockedWorld(own, seed);
while (world.tick < 25_000) world.step();
const [before, bornBefore] = [world.organisms().length, world.totals.births];
let mixed = 0;
world.observer = { ate: () => {}, attacked: () => {}, mixed: () => { mixed++; } };
own.mixRate = 1;
while (world.tick < 60_000 && world.organisms().length > 0) world.step();
const born = world.totals.births - bornBefore;
console.log(JSON.stringify({ seed, before, after: world.organisms().length, mixedShare: mixed / born, birthsPerTick: [bornBefore / 25_000, born / 35_000] }));
