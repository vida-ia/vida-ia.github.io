/**
 * Usage: run.ts N MIXED APART. The population of a mixed world of runs/035 (seed MIXED + N) against the ones that
 * evolved apart in runs/034 (seed APART + N), in both places. Skips it if already done.
 */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { transplant } from '../transplant.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const [n, mixedBase, apartBase] = process.argv.slice(2).map(Number);
if (![n, mixedBase, apartBase].every(Number.isInteger)) throw new Error('usage: run.ts N MIXED APART');
const out = path('../../runs/037');
const target = `${out}/${mixedBase + n}.json`;
const REPLICATES = 6;
const TICKS = 5_000;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const baseline = loadConfig(path('../baseline.json'));
  const genomes = (file: string) => readOrganisms(path(`../../runs/${file}.jsonl`)).map((o) => fromHex(o.genome));
  const mixed = genomes(`035/${mixedBase + n}-feasts`);
  // As big as the mixed world but with crumbs everywhere: tells what the size of the world is worth.
  const large = genomes(`035/${mixedBase + n}-crumbs`);
  const crumbs = genomes(`034/${apartBase + n}-crumbs`);
  const feasts = genomes(`034/${apartBase + n}-feasts`);
  /** Mean share of group a in each place. */
  const against = (a: Genome[], b: Genome[]) => {
    const runs = Array.from({ length: REPLICATES }, (_, i) => transplant(baseline, (mixedBase + n) * 10 + i, a, b, TICKS))
      .filter((r) => r !== null);
    if (runs.length === 0) return null;
    const mean = (place: 'crumbs' | 'feasts') => runs.reduce((sum, r) => sum + r[place], 0) / runs.length;
    return { crumbs: mean('crumbs'), feasts: mean('feasts') };
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({
    n, mixed: mixedBase + n, apart: apartBase + n,
    againstCrumbs: against(mixed, crumbs), againstFeasts: against(mixed, feasts), largeAgainstCrumbs: against(large, crumbs),
  }));
  renameSync(`${target}.tmp`, target);
}
