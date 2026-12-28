/** Usage: run.ts SEED. One family where everybody mixes: what one mother gains with the most alike of ten, and how far the habit of choosing spreads in that same family. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { likeness, mix } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/073');
const target = `${out}/${seed}.json`;
/** Ticks of the past, all with one parent, as long as in experiments 071 and 072. */
const PAST = 65_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
/** Ticks of mixing at random before the trial of one generation, and of the spread. */
const MIXED = 500;
const SPREAD = 2_500;
/** Times that the spread is repeated, since chance weighs a lot in a rare trait. */
const REPEATS = 4;
const RARE = 20;
const PLAIN = 1;
const CHOOSY = 10;
const MOTHERS = 1_000;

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
  const config: SimConfig = { ...base, mixRate: 1, mixAnywhere: true, mixAmong: PLAIN, founders: EACH };
  /** The family starts mixing; one founder in so many chooses among ten, or none does. */
  const start = (s: number, rare: number | null) => {
    const world = new World(config, s, []);
    if (past.length) {
      const founders = pickGenomes(past, EACH, new Rng(s));
      scatter(world, config, (founder) => founders[founder]);
      for (const o of world.organisms()) o.among = rare && o.founder % rare === 0 ? CHOOSY : PLAIN;
    }
    return { world, luck: new Rng(s + 1_000_000) };
  };
  const spread = Array.from({ length: REPEATS }, (_, i) => {
    const { world, luck } = start(seeds(1) + i, RARE);
    const living = run(world, luck, SPREAD);
    return living.length ? living.filter((o) => o.among === CHOOSY).length / living.length : null;
  });
  const plain = start(seeds(2), null);
  const living = run(plain.world, plain.luck, MIXED).map((o) => o.genome.slice());
  const able = living.map(breeds);
  const mothers = living.flatMap((_, i) => (able[i] ? [i] : []));
  const rng = new Rng(seeds(3));
  /** Children that can breed, by how the partner was picked, and how alike it was. */
  const kinds = ['random', 'alike', 'randomFertile', 'alikeFertile', 'sterile'] as const;
  const tally = Object.fromEntries(kinds.map((k) => [k, { trials: 0, fertile: 0, alike: 0, sterilePartner: 0, same: 0 }]));
  for (let n = 0; n < MOTHERS && mothers.length > 0 && living.length > 1; n++) {
    const mother = mothers[rng.below(mothers.length)];
    const met = Array.from({ length: CHOOSY }, () => rng.below(living.length)).filter((i) => i !== mother);
    const closest = (group: number[]) => group.reduce((best, i) => (likeness(living[mother], living[i]) > likeness(living[mother], living[best]) ? i : best), group[0]);
    const fertile = met.filter((i) => able[i]);
    const barren = met.filter((i) => !able[i]);
    const picks = { random: met[0], alike: closest(met), randomFertile: fertile[0], alikeFertile: closest(fertile), sterile: barren[0] };
    // The same draw for all, so that only the partner changes.
    const draw = rng.below(2 ** 31);
    for (const kind of kinds) {
      const partner = picks[kind];
      if (partner === undefined) continue;
      const child = mix(living[mother], living[partner], new Rng(draw));
      const t = tally[kind];
      t.trials++;
      if (breeds(child)) t.fertile++;
      t.alike += likeness(living[mother], living[partner]);
      if (!able[partner]) t.sterilePartner++;
      if (likeness(living[mother], child) === 1) t.same++;
    }
  }
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, past: past.length, living: living.length, able: mothers.length, spread, tally }));
  renameSync(`${target}.tmp`, target);
}
