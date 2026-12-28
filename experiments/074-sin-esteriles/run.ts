/** Usage: run.ts SEED. One family where everybody mixes: how far the habit of choosing the most alike spreads when anyone can be a partner and when only those who have bred can. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/074');
const target = `${out}/${seed}.json`;
/** Ticks of the past, all with one parent, as long as in experiments 071 and 072. */
const PAST = 65_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
const SPREAD = 2_500;
/** Times that the spread is repeated, since chance weighs a lot in a rare trait. */
const REPEATS = 4;
const RARE = 20;
const PLAIN = 1;
/** Candidates that a rare founder meets; half a candidate is one candidate too, so it only marks. */
const CHOOSY = 10;
const MARK = 0.5;
const ARMS = {
  anyone: { from: true, among: CHOOSY },
  anyoneMark: { from: true, among: MARK },
  breeders: { from: 'breeders', among: CHOOSY },
  breedersMark: { from: 'breeders', among: MARK },
} as const;
/** Partners checked per version, met in the last ticks of the first repeat. */
const CHECKED = 200;
const LATE = 500;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000 };
  /** Runs a world with accidents after the calm. */
  const run = (world: World, luck: Rng, ticks: number, calm = 0) => {
    while (world.tick < ticks && world.organisms().length > 0) {
      world.step();
      if (world.tick > calm) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms();
  };
  const known = new Map<string, boolean>();
  const breeds = (genome: Genome) => {
    const key = Buffer.from(genome).toString('base64');
    let answer = known.get(key);
    if (answer === undefined) known.set(key, answer = canBreed(genome, base));
    return answer;
  };
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  const past = run(stockedWorld(base, seed), new Rng(seed + 1_000_000), PAST, SETTLED).map((o) => o.genome.slice());
  const spread = ({ from, among }: (typeof ARMS)[keyof typeof ARMS]) => {
    const config: SimConfig = { ...base, mixRate: 1, mixAnywhere: from, mixAmong: PLAIN, founders: EACH };
    const partners: Genome[] = [];
    let births = 0;
    const shares = Array.from({ length: REPEATS }, (_, i) => {
      // The same founders and draws in every version.
      const s = seeds(1) + i;
      const world = new World(config, s, []);
      if (past.length) {
        const founders = pickGenomes(past, EACH, new Rng(s));
        scatter(world, config, (founder) => founders[founder]);
        for (const o of world.organisms()) o.among = o.founder % RARE === 0 ? among : PLAIN;
      }
      if (i === 0) world.observer = { ate() {}, attacked() {}, mixed(_, partner) { if (world.tick > SPREAD - LATE && partners.length < CHECKED) partners.push(partner.genome); } };
      const living = run(world, new Rng(s + 1_000_000), SPREAD);
      births += world.totals.births;
      return living.length ? living.filter((o) => o.among === among).length / living.length : null;
    });
    return { shares, births, partners: partners.length, sterile: partners.filter((g) => !breeds(g)).length };
  };
  const result = { seed, past: past.length, ...Object.fromEntries(Object.entries(ARMS).map(([name, arm]) => [name, spread(arm)])) };
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
