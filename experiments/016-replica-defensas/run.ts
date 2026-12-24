/** Evolves one pair of worlds and challenges both. Usage: run.ts SEED. Finished pairs are skipped. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms, writeOrganisms } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { challenge } from '../challenge.ts';
import { disarm } from '../disarm.ts';
import { FOUNDERS } from '../founders.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/016');
const target = `${out}/${seed}.json`;
const TIMES = { settle: 2_000, ticks: 1_000 };

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const strain = (file: string) => {
    const armed = readOrganisms(path(`../../runs/${file}.jsonl`)).map((r) => fromHex(r.genome));
    return { armed, harmless: armed.map(disarm) };
  };
  const strains = { 2030: strain('001/baseline-2030'), 2017: strain('004/2017-500000') };

  const evolve = (name: string, rules: SimConfig) => {
    const world = stockedWorld(rules, seed, FOUNDERS.armed);
    while (world.tick < 80_000) world.step();
    const { eaten, stolen } = world.totals;
    while (world.tick < 100_000) world.step();
    writeOrganisms(`${out}/${seed}-${name}.jsonl`, world);
    const gained = world.totals.stolen - stolen;
    const residents: Genome[] = world.organisms().map((o) => disarm(o.genome));
    const trials = ({ armed, harmless }: ReturnType<typeof strain>) => [1, 2, 3, 4, 5, 6].map((s) => {
      const attacked = challenge(config, s, residents, residents, armed, TIMES);
      const control = challenge(config, s, residents, residents, harmless, TIMES);
      return { armed: attacked.x + attacked.y, control: control.x + control.y };
    });
    return {
      population: residents.length,
      totalTheft: world.totals.stolen / (world.totals.eaten + world.totals.stolen),
      finalTheft: gained / (world.totals.eaten - eaten + gained),
      trials: { 2030: trials(strains[2030]), 2017: trials(strains[2017]) },
    };
  };
  const result = { seed, theft: evolve('theft', config), harmless: evolve('harmless', { ...config, bite: 1 }) };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
