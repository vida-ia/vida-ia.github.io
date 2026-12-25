/** Usage: run.ts SEED. One world with two futures, births from one parent or mixed with a neighbour, compared at the end. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { toHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { growthAlone, watchedContest } from '../contest.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/053');
const target = `${out}/${seed}.json`;
/** Only for a quick check that the program works; the experiment uses 25,000. */
const FIRST = Number(process.env.FIRST ?? 25_000);
const [HALF, LAST] = [FIRST * 4, FIRST * 8];
const repeat = <T>(count: number, once: (seed: number) => T) => Array.from({ length: count }, (_, i) => once(seed * 10 + i));

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  /** With rate 0 no random number is drawn, so both futures share their past exactly. */
  const future = (mixRate: number) => {
    const own = { ...config, mixRate: 0 };
    const world = stockedWorld(own, seed);
    let mixed = 0;
    world.observer = { ate: () => {}, attacked: () => {}, mixed: () => { mixed++; } };
    const copies = new Map<number, Genome[]>();
    let before = 0;
    while (true) {
      if ([FIRST, HALF, LAST].includes(world.tick)) copies.set(world.tick, world.organisms().map((o) => o.genome.slice()));
      if (world.tick === FIRST) {
        own.mixRate = mixRate;
        before = world.totals.births;
      }
      if (world.tick >= LAST || world.organisms().length === 0) break;
      world.step();
    }
    const at = (tick: number) => copies.get(tick) ?? [];
    return { first: at(FIRST), half: at(HALF), last: at(LAST), births: world.totals.births - before, mixed };
  };
  const [plain, mixing] = [future(0), future(1)];
  const alone = (genomes: Genome[]) => (genomes.length ? repeat(8, (s) => growthAlone(config, s, genomes, { founders: 50, ticks: 100 })) : null);
  const duel = (a: Genome[], b: Genome[]) =>
    (a.length && b.length ? repeat(4, (s) => watchedContest(config, s, a, b, { each: 600, stocked: false, at: [3_000] })[0]) : null);
  const length = (genomes: Genome[]) => (genomes.length ? genomes.reduce((sum, g) => sum + g.length / 3, 0) / genomes.length : null);
  const samePast = plain.first.map(toHex).join() === mixing.first.map(toHex).join();
  writeFileSync(`${out}/${seed}-genomes.json`, JSON.stringify({ first: plain.first.map(toHex), plain: plain.last.map(toHex), mixing: mixing.last.map(toHex) }));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, first: FIRST, samePast,
    births: { plain: plain.births, mixing: mixing.births }, mixed: mixing.mixed,
    length: { first: length(plain.first), plain: length(plain.last), mixing: length(mixing.last) },
    alone: { plain: alone(plain.last), mixing: alone(mixing.last) },
    duels: { last: duel(mixing.last, plain.last), half: duel(mixing.half, plain.half), control: duel(plain.last, plain.first) },
  }));
  renameSync(`${target}.tmp`, target);
}
