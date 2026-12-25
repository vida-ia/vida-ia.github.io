/** Post hoc, not preregistered. Usage: explore.ts SEED. What the final programs of each future are like, each tested alone and unmixed. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { disassemble, fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { mix } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
const saved = JSON.parse(readFileSync(path(`../../runs/054/${seed}-genomes.json`), 'utf8')) as Record<'plain' | 'near' | 'far', string[]>;
const small = { ...withoutMutation(loadConfig(path('../baseline.json'))), width: 16, height: 16, packetsPerTick: 6 };
const rng = new Rng(seed);
const pick = (genomes: Genome[]) => genomes[rng.below(genomes.length)];
/** One organism alone with some food: births of its family in 300 ticks and whether anyone is left. */
const alone = (genome: Genome, s: number) => {
  const world = new World(small, s, []);
  while (world.totals.injected < 2_000) world.dropPackets();
  world.place(genome, 136, 100, 0);
  for (let i = 0; i < 300 && world.organisms().length > 0; i++) world.step();
  return { births: world.totals.births, lives: world.organisms().length > 0 };
};
const identity = (a: Genome, b: Genome) => {
  const shared = Math.min(a.length, b.length) / 3;
  let same = 0;
  for (let i = 0; i < shared; i++) if (a[i * 3] % 16 === b[i * 3] % 16) same++;
  return same / Math.max(a.length / 3, b.length / 3);
};
const share = (values: boolean[]) => Math.round((100 * values.filter(Boolean).length) / values.length);
const N = 150;
const report = Object.fromEntries((['plain', 'near', 'far'] as const).map((future) => {
  const genomes = saved[future].map(fromHex);
  const own = Array.from({ length: N }, (_, i) => alone(pick(genomes), i));
  const mixed = Array.from({ length: N }, (_, i) => alone(mix(pick(genomes), pick(genomes), rng), i));
  const pairs = Array.from({ length: 500 }, () => identity(pick(genomes), pick(genomes)));
  return [future, {
    livesPct: share(own.map((o) => o.lives)), breedsPct: share(own.map((o) => o.births > 0)),
    mixedLivesPct: share(mixed.map((o) => o.lives)), mixedBreedsPct: share(mixed.map((o) => o.births > 0)),
    likenessPct: Math.round((100 * pairs.reduce((a, b) => a + b, 0)) / pairs.length),
  }];
}));
console.log(JSON.stringify({ seed, ...report }));
if (process.argv[3]) console.log(disassemble(pick(saved.far.map(fromHex))));
