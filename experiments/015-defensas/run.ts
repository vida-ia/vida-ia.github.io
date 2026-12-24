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
const out = path('../../runs/015');
const target = `${out}/${seed}.json`;
const TIMES = { settle: 2_000, ticks: 1_000 };

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const thieves = readOrganisms(path('../../runs/001/baseline-2030.jsonl')).map((r) => fromHex(r.genome));
  const harmless = thieves.map(disarm);

  const evolve = (name: string, rules: SimConfig) => {
    const world = stockedWorld(rules, seed, FOUNDERS.armed);
    while (world.tick < 80_000) world.step();
    const { eaten, stolen } = world.totals;
    while (world.tick < 100_000) world.step();
    writeOrganisms(`${out}/${seed}-${name}.jsonl`, world);
    const gained = world.totals.stolen - stolen;
    const residents: Genome[] = world.organisms().map((o) => disarm(o.genome));
    const trials = [1, 2, 3, 4, 5, 6].map((s) => {
      const armed = challenge(config, s, residents, residents, thieves, TIMES);
      const control = challenge(config, s, residents, residents, harmless, TIMES);
      return { armed: armed.x + armed.y, control: control.x + control.y, stolenShare: armed.stolenShare };
    });
    return { population: residents.length, finalTheft: gained / (world.totals.eaten - eaten + gained), trials };
  };
  const result = { seed, theft: evolve('theft', config), harmless: evolve('harmless', { ...config, bite: 1 }) };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
