/** Exploratory: traits of the 120 populations of experiment 016. Usage: explore.ts PAIR; explore.ts report. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import { disarm } from '../disarm.ts';
import { median, spearman } from '../stats.ts';
import { profile } from './traits.ts';
import type { Traits } from './traits.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const out = path('../../runs/018-explore');
const SIDES = ['theft', 'harmless'] as const;
const NAMES = ['population', 'energy', 'births', 'moving', 'crowding', 'fleeing'] as const;

if (process.argv[2] !== 'report') {
  const pair = Number(process.argv[2]);
  if (!Number.isInteger(pair)) throw new Error('usage: explore.ts PAIR | report');
  if (!existsSync(`${out}/${pair}.json`)) {
    mkdirSync(out, { recursive: true });
    const config = loadConfig(path('../baseline.json'));
    const result = SIDES.map((side) => {
      const pool = readOrganisms(path(`../../runs/016/${pair}-${side}.jsonl`)).map((r) => disarm(fromHex(r.genome)));
      return [1, 2, 3].map((seed) => profile(config, seed, pool));
    });
    writeFileSync(`${out}/${pair}.tmp`, JSON.stringify(result));
    renameSync(`${out}/${pair}.tmp`, `${out}/${pair}.json`);
  }
} else {
  const { pairs } = JSON.parse(readFileSync(path('../016-replica-defensas/results.json'), 'utf8'));
  type Trial = { armed: number; control: number };
  const rows = pairs.map((p: Record<string, { trials: Record<string, Trial[]> }> & { seed: number }) => {
    const traits: Traits[][] = JSON.parse(readFileSync(`${out}/${p.seed}.json`, 'utf8'));
    return SIDES.map((side, i) => ({
      resistance: p[side].trials[2030].reduce((s, t) => s + t.armed / t.control, 0) / 6,
      ...Object.fromEntries(NAMES.map((n) => [n, traits[i].reduce((s, t) => s + t[n], 0) / 3])),
    })) as (Traits & { resistance: number })[];
  }) as (Traits & { resistance: number })[][];
  const all = rows.flat();
  for (const n of NAMES) {
    const higher = rows.filter(([a, b]) => a[n] > b[n]).length;
    const strong = all.filter((r) => r.resistance >= 0.6).map((r) => r[n]);
    const weak = all.filter((r) => r.resistance < 0.2).map((r) => r[n]);
    console.log(n.padEnd(11), 'rho', spearman(all.map((r) => r[n]), all.map((r) => r.resistance)).toFixed(2),
      '| pair difference rho', spearman(rows.map(([a, b]) => a[n] - b[n]), rows.map(([a, b]) => a.resistance - b.resistance)).toFixed(2),
      '| theft side higher', `${higher}/60`, '| medians strong', median(strong).toPrecision(3), 'weak', median(weak).toPrecision(3));
  }
}
