/** Usage: measure.ts PAIR. Pair n: crumbs n against feasts n, and as a control crumbs n against crumbs n + 500. */
import { existsSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import { localAdvantage, transplant } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const pair = Number(process.argv[2]);
if (!Number.isInteger(pair)) throw new Error('usage: measure.ts PAIR');
const target = path(`../../runs/034/${pair}.json`);
const REPLICATES = 6;
const TICKS = 5_000;

if (!existsSync(target)) {
  const baseline = loadConfig(path('../baseline.json'));
  const genomes = (name: string) => readOrganisms(path(`../../runs/034/${name}.jsonl`)).map((o) => fromHex(o.genome));
  const home = genomes(`${pair}-crumbs`);
  const against = (others: ReturnType<typeof genomes>) => {
    if (home.length === 0 || others.length === 0) return null;
    const runs = Array.from({ length: REPLICATES }, (_, i) => transplant(baseline, pair * 10 + i, home, others, TICKS))
      .filter((r) => r !== null);
    if (runs.length === 0) return null;
    const mean = (f: (r: (typeof runs)[number]) => number) => runs.reduce((sum, r) => sum + f(r), 0) / runs.length;
    return { crumbs: mean((r) => r.crumbs), feasts: mean((r) => r.feasts), advantage: mean(localAdvantage), runs: runs.length };
  };
  const result = { pair, different: against(genomes(`${pair}-feasts`)), same: against(genomes(`${pair + 500}-crumbs`)) };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
