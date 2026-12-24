/** Usage: run.ts SEED. Lets both reflex founders live together under four conditions, skipping it if already done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import { REFLEX } from '../founders.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/022');
const target = `${out}/${seed}.json`;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const run = (rules: SimConfig) => {
    const world = stockedWorld(rules, seed, (founder) => (founder % 2 === 0 ? REFLEX.skittish : REFLEX.frozen));
    while (world.tick < 10_000) world.step();
    const living = world.organisms();
    const skittish = living.filter((o) => o.founder % 2 === 0).length;
    const { eaten, stolen } = world.totals;
    return { skittish, frozen: living.length - skittish, theft: stolen / (eaten + stolen) };
  };
  const harmless = { ...config, bite: 1 };
  const result = {
    seed, theft: run(withoutMutation(config)), harmless: run(withoutMutation(harmless)),
    theftMutating: run(config), harmlessMutating: run(harmless),
  };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
