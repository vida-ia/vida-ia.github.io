/** Usage: run.ts SEED. Only fertile programs of a 055 population start; where do sterile children come from under each rule? Skips it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { fromHex, toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import type { Organism } from '../../src/sim/world.ts';
import { scatter } from '../stocked.ts';
import { canBreed } from './fertility.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/057');
const target = `${out}/${seed}.json`;
const TOTAL = 1_200;
const AT = [0, 1_000, 3_000, 10_000, 30_000];

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = { ...withoutMutation(loadConfig(path('../baseline.json'))), founders: TOTAL };
  const known = new Map<string, boolean>();
  const fertile = (genome: Genome) => {
    const key = toHex(genome);
    let answer = known.get(key);
    if (answer === undefined) known.set(key, answer = canBreed(genome, config));
    return answer;
  };
  const saved = (JSON.parse(readFileSync(path(`../../runs/055/${seed}-genomes.json`), 'utf8')) as { breeders: string[] }).breeders.map(fromHex);
  const working = saved.filter(fertile);
  const founders = pickGenomes(working, TOTAL, new Rng(seed));
  const follow = (rule: object) => {
    const world = new World({ ...config, ...rule }, seed, []);
    scatter(world, config, (founder) => founders[founder]);
    // Births by what was mixed: a partner that can breed, one that cannot, or nobody. Children dead within their first tick are missed.
    const tally = { fertile: { births: 0, sterile: 0 }, sterile: { births: 0, sterile: 0 }, alone: { births: 0, sterile: 0 } };
    // Births whose parent fails the test, which should be rare.
    let doubtful = 0;
    const pairs = new Map<number, { parent: Organism; partner: Organism }>();
    world.observer = { ate() {}, attacked() {}, mixed(parent, partner) { pairs.set(parent.id, { parent, partner }); } };
    let last = TOTAL - 1;
    const moments = AT.map((tick) => {
      while (world.tick < tick && world.organisms().length > 0) {
        pairs.clear();
        world.step();
        const before = last;
        for (const child of world.organisms()) {
          if (child.id <= before) continue;
          last = Math.max(last, child.id);
          const pair = pairs.get(child.parentId!);
          if (pair && !fertile(pair.parent.genome)) doubtful++;
          const row = pair ? tally[fertile(pair.partner.genome) ? 'fertile' : 'sterile'] : tally.alone;
          row.births++;
          if (!fertile(child.genome)) row.sterile++;
        }
      }
      const living = world.organisms();
      return { living: living.length, sterile: living.filter((o) => !fertile(o.genome)).length, births: world.totals.births };
    });
    return { moments, tally, doubtful };
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, at: AT, working: working.length / saved.length,
    none: follow({}), breeders: follow({ mixRate: 1, mixAnywhere: 'breeders' }), anyone: follow({ mixRate: 1, mixAnywhere: true }),
  }));
  renameSync(`${target}.tmp`, target);
}
