/** Usage: run.ts SEED. Lets avoiders and the rest of one population of experiment 017 compete, skipping it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { challenge } from '../challenge.ts';
import { disarm } from '../disarm.ts';
import { avoider } from '../nudge.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const population = Number(process.argv[2]);
if (!Number.isInteger(population)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/019');
const target = `${out}/${population}.json`;
const TIMES = { settle: 2_000, ticks: 2_000 };

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const { trials } = JSON.parse(readFileSync(path(`../../runs/017/${population}.json`), 'utf8')).harmless as
    { trials: { armed: number; control: number }[] };
  const viable = trials.every((t) => t.control > 0) && trials.reduce((s, t) => s + t.control, 0) / trials.length >= 800;
  let result: object = { population, viable };
  if (viable) {
    const genomes = (file: string) => readOrganisms(path(`../../runs/${file}.jsonl`)).map((r) => fromHex(r.genome));
    const residents = genomes(`017/${population}-harmless`).map(disarm);
    const thieves = genomes('001/baseline-2030');
    // Founders of the first half are numbered below this.
    const half = Math.floor(config.founders / 2);
    const compete = (enemies: Genome[], rate: number, cost: number) => [1, 2, 3].map((seed) => {
      const push = avoider(rate, seed, { cost, applies: (o) => o.founder < half });
      const { x, y } = challenge(config, seed, residents, residents, enemies, TIMES, push);
      return { avoiders: x, others: y };
    });
    const arms = (enemies: Genome[]) =>
      ({ off: compete(enemies, 0, 0), free: compete(enemies, 1, 0), paid: compete(enemies, 1, 5) });
    result = {
      population, viable, resistance: trials.reduce((s, t) => s + t.armed / t.control, 0) / trials.length,
      armed: arms(thieves), harmless: arms(thieves.map(disarm)),
    };
  }
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
