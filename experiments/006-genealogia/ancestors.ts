/** EXPLORATORY. Usage: ancestors.ts SEED. How much each genome of the lineage steals when alone in a world. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { OP, disassemble, fromHex } from '../../src/sim/genome.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const file = path(`../../runs/006/${process.argv[2]}.json`);
const { steps, ...rest }: { steps: { tick: number; genome: string }[] } = JSON.parse(readFileSync(file, 'utf8'));
const config = withoutMutation(loadConfig(path('../baseline.json')));
const measured = steps.map((step) => {
  const genome = fromHex(step.genome);
  const world = stockedWorld(config, 1);
  for (const organism of world.organisms()) organism.genome = genome;
  for (let i = 0; i < 1000; i++) world.step();
  const { eaten, stolen } = world.totals;
  for (let i = 0; i < 1000; i++) world.step();
  const taken = world.totals.stolen - stolen;
  return {
    ...step, attacks: genome.filter((byte, i) => i % 3 === 0 && byte % 16 === OP.ATTACK).length,
    alone: taken / (world.totals.eaten - eaten + taken || 1), population: world.organisms().length,
  };
});
writeFileSync(file, JSON.stringify({ ...rest, steps: measured }));
const lines = [`== ${process.argv[2]}`];
const start = Math.max(1, measured.findIndex((s) => s.attacks > 0) - 1);
measured.forEach((s, i) => {
  if (i >= start) lines.push(`${i} t${s.tick} attacks ${s.attacks} steals ${(100 * s.alone).toFixed(2)} % pop ${s.population}`);
});
const jump = measured.findIndex((s) => s.alone > 0.02);
for (const i of [jump - 1, jump]) {
  if (measured[i]) lines.push(`step ${i}: ${disassemble(fromHex(measured[i].genome)).replaceAll('\n', ' | ')}`);
}
console.log(lines.join('\n'));
