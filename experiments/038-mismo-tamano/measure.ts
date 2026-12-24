/** Usage: measure.ts SEED. The mixed world of runs/035 against worlds of its size with one kind of food; skips it if done. */
import { existsSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { transplant } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: measure.ts SEED');
const target = path(`../../runs/038/${seed}.json`);
const REPLICATES = 6;

if (!existsSync(target)) {
  const baseline = loadConfig(path('../baseline.json'));
  const genomes = (file: string) => readOrganisms(path(`../../runs/${file}.jsonl`)).map((o) => fromHex(o.genome));
  // Mean share of group a in each place.
  const against = (a: Genome[], b: Genome[]) => {
    const runs = Array.from({ length: REPLICATES }, (_, i) => transplant(baseline, seed * 10 + i, a, b, 5_000))
      .filter((r) => r !== null);
    if (runs.length === 0) return null;
    const mean = (place: 'crumbs' | 'feasts') => runs.reduce((sum, r) => sum + r[place], 0) / runs.length;
    return { crumbs: mean('crumbs'), feasts: mean('feasts') };
  };
  const [mixed, crumbs, feasts] = [genomes(`035/${seed}-feasts`), genomes(`035/${seed}-crumbs`), genomes(`038/${seed}-feasts`)];
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, againstCrumbs: against(mixed, crumbs), againstFeasts: against(mixed, feasts), specialists: against(crumbs, feasts),
  }));
  renameSync(`${target}.tmp`, target);
}
