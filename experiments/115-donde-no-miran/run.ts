/** Usage: run.ts SEED [OUT]. An adapted population with one parent goes on without parasites, with some that see whole programs, or with some that only see what can run; then counts how many instructions there are and how many can run. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { runTurn } from '../../src/sim/interpreter.ts';
import { stockedWorld } from '../stocked.ts';
import { Parasites } from '../102-parasitos/parasites.ts';
import { core, reachable } from './core.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED [OUT]');
const out = path(`../../runs/${process.argv[3] ?? '115'}`);
const target = `${out}/${seed}.json`;
/** Crumbs become feasts here. */
const CHANGE = 25_000;
/** The futures part here, once adapted to feasts. */
const START = CHANGE + 40_000;
const LAST = START + 20_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
/** The same energy in ten times fewer packets, as in experiment 034. */
const FOOD = {
  crumbs: { packetsPerTick: 400, packetEnergy: 10 },
  feasts: { packetsPerTick: 40, packetEnergy: 100 },
};
/** The parasites of experiment 102. */
const RULES = { fit: 0.5, death: 0.005, brood: 20, most: 20_000, learn: 0.1 };
const FIRST = 100;
/** Chance that a parasite comes from outside in a tick. */
const ARRIVAL = 0.05;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000, ...FOOD.crumbs };
  /** After the common past come no parasites, or parasites that see whole programs, or only what can run. */
  const future = (sees: ((genome: Genome) => Genome) | null) => {
    const own: SimConfig = { ...base };
    const world = stockedWorld(own, seed);
    const luck = new Rng(seed + 1_000_000);
    const fate = new Rng(seed + 2_000_000);
    const living = () => world.organisms().map((o) => o.genome.slice());
    let start: Genome[] = [];
    let parasites: Parasites | null = null;
    let killed = 0;
    while (world.tick < LAST && world.organisms().length > 0) {
      if (world.tick === CHANGE) Object.assign(own, FOOD.feasts);
      if (world.tick === START) {
        start = living();
        if (sees) parasites = new Parasites({ ...RULES, aligned: true }, Array.from({ length: FIRST }, () => sees(start[fate.below(start.length)])), fate);
      }
      world.step();
      if (world.tick > SETTLED) world.clear(() => luck.chance(ACCIDENT));
      if (!parasites || !sees) continue;
      const now = world.organisms();
      if (now.length > 0 && fate.chance(ARRIVAL)) parasites.keys.push(sees(now[fate.below(now.length)].genome));
      const dead = parasites.step(own.width * own.height, (cell) => { const host = world.organismAt(cell); return host ? sees(host.genome) : null; });
      world.clear((cell) => dead.has(cell));
      killed += dead.size;
    }
    return { start, last: living(), killed };
  };
  /** Which instructions of a program run at least once in many steps with changing senses. */
  const used = (genome: Genome, s: number) => {
    const rng = new Rng(s);
    const cpu = { genome, registers: new Int32Array(8), pc: 0 };
    const senses = { energy: () => rng.below(1_000), food: () => (rng.chance(0.3) ? 100 : 0), organism: () => (rng.chance(0.3) ? 200 : 0) };
    const seen = new Set<number>();
    for (let i = 0; i < 3_000; i++) {
      seen.add(cpu.pc);
      runTurn(cpu, senses, rng, 1);
    }
    return seen.size;
  };
  const [healthy, whole, runs] = [future(null), future((g) => g), future(core)];
  if ([whole, runs].some((f) => JSON.stringify(f.start) !== JSON.stringify(healthy.start))) throw new Error('the futures do not share their past');
  const each = <T>(measure: (genomes: Genome[]) => T) => ({ start: measure(healthy.start), healthy: measure(healthy.last), whole: measure(whole.last), runs: measure(runs.last) });
  const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
  writeFileSync(`${target}.tmp`, JSON.stringify({
    seed, living: each((g) => g.length), instructions: each((g) => mean(g.map((one) => one.length / 3))), kinds: each((g) => new Set(g.map((one) => one.join())).size),
    killed: { whole: whole.killed, runs: runs.killed },
    used: each((g) => mean(g.map((one, k) => used(one, k)))),
    reach: each((g) => mean(g.map((one) => reachable(one).size))),
  }));
  renameSync(`${target}.tmp`, target);
}
