/** Usage: run.ts SEED. Sterile copies enter a fertile population of 055 under three rules of who can be a partner. Skips it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { scatter } from '../stocked.ts';
import { cannotReproduce, sterilised } from './sterile.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/056');
const target = `${out}/${seed}.json`;
const TOTAL = 1_200;
const STERILE = 120;
const AT = [0, 1_000, 3_000, 10_000, 30_000];

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = { ...withoutMutation(loadConfig(path('../baseline.json'))), founders: TOTAL };
  // The populations where only breeders lent their program: used to mixing and fertile.
  const saved = (JSON.parse(readFileSync(path(`../../runs/055/${seed}-genomes.json`), 'utf8')) as { breeders: string[] }).breeders.map(fromHex);
  const founders: Genome[] = pickGenomes(saved, TOTAL, new Rng(seed)).map((genome, i) => (i < STERILE ? sterilised(genome) : genome));
  const follow = (rule: object) => {
    const world = new World({ ...config, ...rule }, seed, []);
    scatter(world, config, (founder) => founders[founder]);
    return AT.map((tick) => {
      while (world.tick < tick && world.organisms().length > 0) world.step();
      const living = world.organisms();
      return { living: living.length, sterile: living.filter((o) => cannotReproduce(o.genome)).length, births: world.totals.births };
    });
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, at: AT,
    none: follow({}), breeders: follow({ mixRate: 1, mixAnywhere: 'breeders' }), anyone: follow({ mixRate: 1, mixAnywhere: true }),
  }));
  renameSync(`${target}.tmp`, target);
}
