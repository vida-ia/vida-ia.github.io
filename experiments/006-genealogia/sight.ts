/** EXPLORATORY. Usage: sight.ts blind | sight.ts history. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { OP, fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { median } from '../stats.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const has = (genome: Genome, op: number) => genome.some((byte, i) => i % 3 === 0 && byte % 16 === op);

if (process.argv[2] === 'blind') {
  const config = withoutMutation(loadConfig(path('../baseline.json')));
  const alone = (genome: Genome) => {
    const world = stockedWorld(config, 1);
    for (const organism of world.organisms()) organism.genome = genome;
    for (let i = 0; i < 1000; i++) world.step();
    const { eaten, stolen } = world.totals;
    for (let i = 0; i < 1000; i++) world.step();
    const taken = world.totals.stolen - stolen;
    return `${(100 * taken / (world.totals.eaten - eaten + taken || 1)).toFixed(2)} % pop ${world.organisms().length}`;
  };
  for (const seed of [2011, 2017, 2030, 2038]) {
    const { steps } = JSON.parse(readFileSync(path(`../../runs/006/${seed}.json`), 'utf8')) as
      { steps: { genome: string; alone: number }[] };
    const thief = fromHex(steps.find((s) => s.alone > 0.02)!.genome);
    const positions = Array.from({ length: thief.length / 3 }, (_, i) => i).filter((i) => thief[i * 3] % 16 === OP.SENSE_ORG);
    console.log(seed, 'intact', alone(thief), ...positions.map((position) => {
      const blind = thief.map((byte, i) => (i === position * 3 ? OP.NOP : byte));
      return `| SENSE_ORG@${position} removed: ${alone(blind)}`;
    }));
  }
} else {
  const { worlds } = JSON.parse(readFileSync(path('../004-mas-tiempo/results.json'), 'utf8')) as
    { worlds: { seed: number; windows: number[] }[] };
  const honest = worlds.filter((w) => w.windows.every((s) => s < 0.05));
  for (const tick of [50_000, 100_000, 150_000, 200_000, 300_000, 400_000, 500_000]) {
    const carriers = (op: number) => honest.map(({ seed }) => {
      const genomes = readOrganisms(path(`../../runs/004/${seed}-${tick}.jsonl`)).map((r) => fromHex(r.genome));
      return genomes.filter((genome) => has(genome, op)).length / genomes.length;
    });
    const line = (['SENSE_ORG', 'ATTACK', 'SENSE_FOOD'] as const).map((name) => {
      const shares = carriers(OP[name]);
      return `${name} median ${median(shares).toFixed(3)}, majority in ${shares.filter((s) => s > 0.5).length}/36`;
    });
    console.log(tick, line.join(' | '));
  }
}
