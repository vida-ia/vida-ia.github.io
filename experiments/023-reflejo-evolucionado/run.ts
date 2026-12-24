/** Usage: run.ts SEED... Measures how both populations of each pair of experiment 017 react to a bite. */
import { mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import { reaction } from '../reaction.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const SAMPLE = 100;
const SEEDS = Array.from({ length: 40 }, (_, i) => i);
const out = path('../../runs/023');
const config = loadConfig(path('../baseline.json'));
mkdirSync(out, { recursive: true });

for (const pair of process.argv.slice(2).map(Number)) {
  if (!Number.isInteger(pair)) throw new Error('usage: run.ts SEED...');
  const side = (name: string) => {
    const records = readOrganisms(path(`../../runs/017/${pair}-${name}.jsonl`));
    const size = Math.min(SAMPLE, records.length);
    const sample = Array.from({ length: size }, (_, i) => fromHex(records[Math.floor((i * records.length) / size)].genome));
    const measured = sample.map((genome) => reaction(config, genome, SEEDS)).filter((r) => r !== null);
    const mean = (key: 'saved' | 'calm') => measured.reduce((sum, r) => sum + r[key], 0) / measured.length;
    return { sampled: size, measured: measured.length, saved: mean('saved'), calm: mean('calm') };
  };
  writeFileSync(`${out}/${pair}.tmp`, JSON.stringify({ pair, theft: side('theft'), harmless: side('harmless') }));
  renameSync(`${out}/${pair}.tmp`, `${out}/${pair}.json`);
}
