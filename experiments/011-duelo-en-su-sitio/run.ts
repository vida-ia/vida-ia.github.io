/** Usage: run.ts --list prints the jobs; run.ts MUTATION_FACTOR WORLD runs one, skipping it if already done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { disarm } from '../disarm.ts';
import { duel } from '../duel.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const TIMES = { settle: 1_000, ticks: 10_000 };

if (process.argv[2] === '--list') {
  const { thieves }: { thieves: { factor: number; seed: number; wins: number | null }[] } =
    JSON.parse(readFileSync(path('../010-replica-mutacion/results.json'), 'utf8'));
  for (const { factor, seed, wins } of thieves) if (wins !== null) console.log(factor, seed);
} else {
  const [factor, world] = process.argv.slice(2).map(Number);
  if (![1, 4].includes(factor) || !Number.isInteger(world)) throw new Error('usage: run.ts --list | 1|4 WORLD');
  const out = path('../../runs/011');
  const target = `${out}/${world}.json`;
  if (!existsSync(target)) {
    mkdirSync(out, { recursive: true });
    const base = loadConfig(path('../baseline.json'));
    const config = {
      ...base,
      byteMutationRate: factor * base.byteMutationRate, insertRate: factor * base.insertRate,
      deleteRate: factor * base.deleteRate, duplicateRate: factor * base.duplicateRate,
    };
    const records = readOrganisms(path(`../../runs/010/${world}.jsonl`));
    const armed = Array.from({ length: 12 }, (_, i) => duel(config, i + 1, records, disarm, TIMES));
    const neutral = Array.from({ length: 4 }, (_, i) => duel(config, i + 101, records, (genome) => genome, TIMES));
    writeFileSync(`${target}.tmp`, JSON.stringify({ factor, world, armed, neutral }));
    renameSync(`${target}.tmp`, target);
  }
}
