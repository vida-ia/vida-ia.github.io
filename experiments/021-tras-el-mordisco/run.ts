/** Usage: run.ts SEED. Lets those who step aside compete in one population of experiment 017, skipping it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Organism, World } from '../../src/sim/world.ts';
import { challenge } from '../challenge.ts';
import { disarm } from '../disarm.ts';
import { INVADER } from '../invade.ts';
import { avoider, biteAvoider } from '../nudge.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const TIMES = { settle: 2_000, ticks: 2_000 };

const population = Number(process.argv[2]);
if (!Number.isInteger(population)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/021');
const target = `${out}/${population}.json`;
if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const { trials } = JSON.parse(readFileSync(path(`../../runs/017/${population}.json`), 'utf8')).theft as
    { trials: { armed: number; control: number }[] };
  const viable = trials.every((t) => t.control > 0) && trials.reduce((s, t) => s + t.control, 0) / trials.length >= 800;
  let result: object = { population, viable };
  if (viable) {
    const genomes = (file: string) => readOrganisms(path(`../../runs/${file}.jsonl`)).map((r) => fromHex(r.genome));
    const residents = genomes(`017/${population}-theft`).map(disarm);
    const thieves = genomes('001/baseline-2030');
    // Founders of the first half are numbered below this.
    const half = Math.floor(config.founders / 2);
    const applies = (o: Organism) => o.founder < half;
    const compete = (push: (seed: number) => (world: World) => number) => [1, 2, 3].map((seed) => {
      const { x, y } = challenge(config, seed, residents, residents, thieves, TIMES, push(seed));
      return { avoiders: x, others: y };
    });
    result = {
      population, viable, off: compete((seed) => avoider(0, seed)),
      thief5: compete((seed) => avoider(1, seed, { cost: 5, applies, from: (o) => o.founder === INVADER })),
      bite5: compete((seed) => biteAvoider(seed, { cost: 5, applies })),
      bite15: compete((seed) => biteAvoider(seed, { cost: 15, applies })),
    };
  }
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
