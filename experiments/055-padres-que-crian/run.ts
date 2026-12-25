/** Usage: run.ts SEED. One world with three futures: one parent, mixed with any of the living or only with those who breed. Skips it if done. */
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
const out = path('../../runs/055');
const target = `${out}/${seed}.json`;
/** Only for a quick check that the program works; the experiment uses 25,000. */
const FIRST = Number(process.env.FIRST ?? 25_000);
const LAST = FIRST * 8;
const repeat = <T>(count: number, once: (seed: number) => T) => Array.from({ length: count }, (_, i) => once(seed * 10 + i));

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  /** With rate 0 no random number is drawn, so all futures share their past exactly. */
  const future = (mixRate: number, mixAnywhere?: true | 'breeders') => {
    const own = { ...config, mixRate: 0, ...(mixAnywhere ? { mixAnywhere } : {}) };
    const world = stockedWorld(own, seed);
    let mixed = 0;
    world.observer = { ate: () => {}, attacked: () => {}, mixed: () => { mixed++; } };
    const copies = new Map<number, Genome[]>();
    let before = 0;
    while (true) {
      if ([FIRST, LAST].includes(world.tick)) copies.set(world.tick, world.organisms().map((o) => o.genome.slice()));
      if (world.tick === FIRST) {
        own.mixRate = mixRate;
        before = world.totals.births;
      }
      if (world.tick >= LAST || world.organisms().length === 0) break;
      world.step();
    }
    const at = (tick: number) => copies.get(tick) ?? [];
    return { first: at(FIRST), last: at(LAST), births: world.totals.births - before, mixed, size: world.organisms().length };
  };
  const [plain, breeders, living] = [future(0), future(1, 'breeders'), future(1, true)];
  const alone = (genomes: Genome[]) => (genomes.length ? repeat(8, (s) => growthAlone(config, s, genomes, { founders: 50, ticks: 100 })) : null);
  const duel = (a: Genome[], b: Genome[]) =>
    (a.length && b.length ? repeat(4, (s) => watchedContest(config, s, a, b, { each: 600, stocked: false, at: [3_000] })[0]) : null);
  const length = (genomes: Genome[]) => (genomes.length ? genomes.reduce((sum, g) => sum + g.length / 3, 0) / genomes.length : null);
  const past = plain.first.map(toHex).join();
  const samePast = [breeders, living].every((f) => f.first.map(toHex).join() === past);
  const each = <T>(measure: (f: typeof plain) => T) => ({ plain: measure(plain), breeders: measure(breeders), living: measure(living) });
  writeFileSync(`${out}/${seed}-genomes.json`, JSON.stringify({ first: plain.first.map(toHex), ...each((f) => f.last.map(toHex)) }));
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, first: FIRST, samePast,
    births: each((f) => f.births), mixed: each((f) => f.mixed), size: each((f) => f.size), length: each((f) => length(f.last)), alone: each((f) => alone(f.last)),
    duels: { versusLiving: duel(breeders.last, living.last), versusPlain: duel(breeders.last, plain.last), control: duel(plain.last, plain.first) },
  }));
  renameSync(`${target}.tmp`, target);
}
