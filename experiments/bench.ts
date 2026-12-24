import { readFileSync } from 'node:fs';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { parseConfig } from '../src/sim/config.ts';
import { World } from '../src/sim/world.ts';

const config = parseConfig(JSON.parse(readFileSync(new URL('./baseline.json', import.meta.url), 'utf8')));
const world = new World(config, 1, Array(config.founders).fill(ANCESTOR));
const start = performance.now();
for (let i = 1; i <= 5000; i++) {
  world.step();
  if (i % 1000 === 0) console.log(`tick ${i}: population ${world.organisms().length}`);
}
console.log(`${Math.round(5000 / ((performance.now() - start) / 1000))} ticks/s`);
