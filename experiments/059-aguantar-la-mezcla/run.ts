/** Usage: run.ts SEED [OTHER]. How often children stay fertile when mothers evolved with one parent or mixing. Uses the final programs of 055. Skips it if done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { fromHex, toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { mix } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { changed } from '../058-parejas-al-azar/pairs.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
const other = Number(process.argv[3] ?? (seed === 55_090 ? 55_001 : seed + 1));
if (!Number.isInteger(seed) || !Number.isInteger(other)) throw new Error('usage: run.ts SEED [OTHER]');
const out = path('../../runs/059');
const target = `${out}/${seed}.json`;
const CHILDREN = 400;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const known = new Map<string, boolean>();
  const fertile = (genome: Genome) => {
    const key = toHex(genome);
    let answer = known.get(key);
    if (answer === undefined) known.set(key, answer = canBreed(genome, config));
    return answer;
  };
  type Saved = Record<'first' | 'plain' | 'breeders', string[]>;
  const load = (s: number, which: keyof Saved) => (JSON.parse(readFileSync(path(`../../runs/055/${s}-genomes.json`), 'utf8')) as Saved)[which].map(fromHex).filter(fertile);
  // The same strangers for both kinds of mother: they come from another world, from before any mixing.
  const strangers = load(other, 'first');
  const measure = (which: 'plain' | 'breeders') => {
    const mothers = load(seed, which);
    const count = { mothers: mothers.length, distinct: new Set(mothers.map(toHex)).size, length: 0, own: 0, strange: 0, strangeChanged: 0, mutated: 0, mutatedMore: 0 };
    if (mothers.length === 0 || strangers.length === 0) return count;
    // Both kinds share the draws of mothers, partners and blocks.
    const rng = new Rng(seed);
    const from = (list: readonly Genome[], draw: number) => list[Math.floor((draw / 2 ** 30) * list.length)];
    for (let i = 0; i < CHILDREN; i++) {
      const [m, p, block, at] = [0, 0, 0, 0].map(() => rng.below(2 ** 30));
      const mother = from(mothers, m);
      count.length += mother.length / 3 / CHILDREN;
      const strange = mix(mother, from(strangers, p), new Rng(block));
      if (fertile(strange)) count.strange++;
      count.strangeChanged += changed(mother, strange) / CHILDREN;
      if (fertile(mix(mother, from(mothers, p), new Rng(block)))) count.own++;
      const spot = new Rng(at);
      const mutant = mother.slice();
      /** Instructions chosen at random become others; the same one can be chosen twice. */
      const change = (times: number) => {
        for (let t = 0; t < times; t++) {
          const place = spot.below(mother.length / 3) * 3;
          for (let b = 0; b < 3; b++) mutant[place + b] = spot.below(256);
        }
      };
      change(1);
      if (fertile(mutant)) count.mutated++;
      change(3);
      if (fertile(mutant)) count.mutatedMore++;
    }
    return count;
  };
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, other, strangers: strangers.length, children: CHILDREN, plain: measure('plain'), breeders: measure('breeders') }));
  renameSync(`${target}.tmp`, target);
}
