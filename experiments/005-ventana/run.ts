/** Usage: run.ts --list prints the jobs; run.ts SEED runs one resident world, skipping it if already done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { OP, fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { disarm } from '../disarm.ts';
import { withRandomInsertion } from '../insert.ts';
import { invade } from '../invade.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const load = (file: string): Genome[] => readOrganisms(path(`../../runs/${file}.jsonl`)).map((r) => fromHex(r.genome));
const mean = (values: number[]) => values.reduce((a, b) => a + b) / values.length;

const [job] = process.argv.slice(2);
if (job === '--list') {
  const { worlds } = JSON.parse(readFileSync(path('../004-mas-tiempo/results.json'), 'utf8')) as
    { worlds: { seed: number; windows: number[] }[] };
  for (const { seed, windows } of worlds) if (windows.every((share) => share < 0.05)) console.log(seed);
} else {
  const out = path('../../runs/005');
  const target = `${out}/${job}.json`;
  if (!existsSync(target)) {
    mkdirSync(out, { recursive: true });
    const config = loadConfig(path('../baseline.json'));
    const access = (residents: Genome[], op: number) => [1, 2, 3, 4].map((seed) => {
      const rng = new Rng(seed);
      return invade(config, seed, residents, residents.map((genome) => withRandomInsertion(genome, op, rng)));
    });
    const age = (tick: number) => {
      const residents = load(`004/${job}-${tick}`);
      return { attack: access(residents, OP.ATTACK), nop: access(residents, OP.NOP) };
    };
    const old = load(`004/${job}-500000`);
    const thieves = load('001/baseline-2030');
    const viability = (invaders: Genome[]) => mean([1, 2].map((seed) => invade(config, seed, old, invaders)));
    const result = {
      seed: Number(job), young: age(50_000), old: age(500_000),
      thieves: { armed: viability(thieves), disarmed: viability(thieves.map(disarm)) },
    };
    writeFileSync(`${target}.tmp`, JSON.stringify(result));
    renameSync(`${target}.tmp`, target);
  }
}
