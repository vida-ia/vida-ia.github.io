/** Usage: run.ts --list prints the populations; run.ts POPULATION runs one, skipping it if already done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import { challenge } from '../challenge.ts';
import { disarm } from '../disarm.ts';
import { INVADER } from '../invade.ts';
import { avoider } from '../nudge.ts';
import { POPULATIONS } from './populations.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const TIMES = { settle: 2_000, ticks: 2_000 };

/** The 016 stored its trials by thief lineage. */
type Trials = { armed: number; control: number }[];
type Stored = { harmless: { trials: Trials | Record<'2030', Trials> } };

if (process.argv[2] === '--list') {
  for (const population of POPULATIONS) console.log(population);
} else {
  const population = Number(process.argv[2]);
  if (!POPULATIONS.includes(population)) throw new Error('usage: run.ts --list | POPULATION');
  const source = population < 16_000 ? '015' : '016';
  const out = path('../../runs/020');
  const target = `${out}/${population}.json`;
  if (!existsSync(target)) {
    mkdirSync(out, { recursive: true });
    const config = loadConfig(path('../baseline.json'));
    const stored: Stored = JSON.parse(readFileSync(path(`../../runs/${source}/${population}.json`), 'utf8'));
    const { trials: saved } = stored.harmless;
    const trials = Array.isArray(saved) ? saved : saved[2030];
    const viable = trials.every((t) => t.control > 0) && trials.reduce((s, t) => s + t.control, 0) / trials.length >= 800;
    let result: object = { population, viable };
    if (viable) {
      const genomes = (file: string) => readOrganisms(path(`../../runs/${file}.jsonl`)).map((r) => fromHex(r.genome));
      const residents = genomes(`${source}/${population}-harmless`).map(disarm);
      const thieves = genomes('001/baseline-2030');
      // Founders of the first half are numbered below this.
      const half = Math.floor(config.founders / 2);
      const compete = (rate: number, cost: number, onlyThieves = false) => [1, 2, 3].map((seed) => {
        const push = avoider(rate, seed, {
          cost, applies: (o) => o.founder < half, from: (o) => !onlyThieves || o.founder === INVADER,
        });
        const { x, y } = challenge(config, seed, residents, residents, thieves, TIMES, push);
        return { avoiders: x, others: y };
      });
      result = {
        population, viable, off: compete(0, 0), all5: compete(1, 5), thief5: compete(1, 5, true),
        all1: compete(1, 1), all2: compete(1, 2), all3: compete(1, 3),
      };
    }
    writeFileSync(`${target}.tmp`, JSON.stringify(result));
    renameSync(`${target}.tmp`, target);
  }
}
