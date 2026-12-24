/** Usage: run.ts --list prints the worlds; run.ts WORLD runs one, skipping it if already done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { Rng } from '../../src/sim/rng.ts';
import { duel } from '../duel.ts';
import { graft } from '../graft.ts';
import type { Graft } from '../graft.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

if (process.argv[2] === '--list') {
  const { worlds }: { worlds: { factor: number; seed: number; emergedBy: number | null }[] } =
    JSON.parse(readFileSync(path('../010-replica-mutacion/results.json'), 'utf8'));
  for (const { seed } of worlds.filter((w) => w.factor === 1 && w.emergedBy === null).slice(0, 40)) console.log(seed);
} else {
  const world = Number(process.argv[2]);
  if (!Number.isInteger(world)) throw new Error('usage: run.ts --list | WORLD');
  const out = path('../../runs/012');
  const target = `${out}/${world}.json`;
  if (!existsSync(target)) {
    mkdirSync(out, { recursive: true });
    const config = loadConfig(path('../baseline.json'));
    const records = readOrganisms(path(`../../runs/010/${world}.jsonl`));
    const shares = (kind: Graft) => [1, 2, 3, 4].map((seed) => {
      const rng = new Rng(seed);
      return 1 - duel(config, seed, records, (genome) => graft(genome, kind, rng), { settle: 1_000, ticks: 10_000 });
    });
    writeFileSync(`${target}.tmp`, JSON.stringify({ world, inert: shares('inert'), blind: shares('blind'), guided: shares('guided') }));
    renameSync(`${target}.tmp`, target);
  }
}
