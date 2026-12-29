/** Usage: run.ts SEED [OUT]. Two sisters evolve apart; then the programs of one are rewritten, moving their vital instructions or only the others, and crossed with the other sister. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { SimConfig } from '../../src/sim/config.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { disassemble, OP } from '../../src/sim/genome.ts';
import { mix } from '../../src/sim/mixing.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path(`../../runs/${process.argv[3] ?? '083'}`);
const target = `${out}/${seed}.json`;
/** Ticks of the common past, and of the sisters apart. */
const PAST = 25_000;
const APART = 40_000;
const ACCIDENT = 1 / 100;
const SETTLED = 5_000;
const EACH = 1_200;
/** Fertile programs looked at in each sister. */
const PROGRAMS = 12;
const HYBRIDS = 300;
/** Attempts at reordering the rest of a program without leaving it unable to breed. */
const TRIES = 200;
/** Both sisters live the same way. */
const ARMS: Record<string, Partial<SimConfig>> = {
  alone: {},
  /** Every child mixes with someone of its own family, whoever it is. */
  mixing: { mixRate: 1, mixAnywhere: true },
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const base: SimConfig = { ...loadConfig(path('../baseline.json')), cellCap: 1_000 };
  /** Advances a world to a tick, with accidents after the calm. */
  const advance = (world: World, luck: Rng, until: number, calm = 0) => {
    while (world.tick < until && world.organisms().length > 0) {
      world.step();
      if (world.tick > calm) world.clear(() => luck.chance(ACCIDENT));
    }
    return world.organisms().map((o) => o.genome.slice());
  };
  const known = new Map<string, boolean>();
  const breeds = (genome: Genome) => {
    const key = Buffer.from(genome).toString('base64');
    if (!known.has(key)) known.set(key, canBreed(genome, base));
    return known.get(key)!;
  };
  /** What each instruction does, whatever its idle bits say. */
  const meaning = (genome: Genome) => disassemble(genome).split('\n').map((line) => line.slice(line.indexOf(' ') + 1));
  /** Places whose instruction, turned into one that does nothing, leaves the program unable to breed. */
  const vital = (genome: Genome) => Array.from({ length: genome.length / 3 }, (_, i) => i).filter((i) => {
    const broken = genome.slice();
    broken.set([OP.NOP, 0, 0], i * 3);
    return !breeds(broken);
  });
  const kept = (does: string[], places: number[], other: string[]) => (places.length ? places.filter((i) => does[i] === other[i]).length / places.length : 1);
  /** The same program starting elsewhere: jumps are relative and go round, so it does the same from another first instruction. */
  const turn = (genome: Genome, by: number): Genome => Uint8Array.from([...genome.subarray(by * 3), ...genome.subarray(0, by * 3)]);
  const shuffle = (places: number[], rng: Rng) => {
    const order = places.slice();
    for (let i = order.length - 1; i > 0; i--) {
      const j = rng.below(i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  };
  const read = (group: Genome[], rng: Rng) => {
    const fertile = pickGenomes(group, Math.min(group.length, PROGRAMS * 5), rng).filter(breeds).slice(0, PROGRAMS);
    return fertile.map((genome) => ({ genome, does: meaning(genome), vital: vital(genome) }));
  };
  type Program = ReturnType<typeof read>[number];
  /** The program turned at random so that no vital place does what it did, and the program with only the other instructions reordered; both able to breed. */
  const rewrite = ({ genome, does, vital: places }: Program, rng: Rng) => {
    const all = does.map((_, i) => i);
    const turns = shuffle(all.slice(1), rng).map((by) => turn(genome, by));
    const moved = turns.find((g) => kept(does, places, meaning(g)) === 0 && breeds(g));
    const rest = all.filter((i) => !places.includes(i));
    let reordered: Genome | undefined;
    for (let k = 0; k < TRIES && !reordered; k++) {
      const candidate = genome.slice();
      shuffle(rest, rng).forEach((from, i) => candidate.set(genome.subarray(from * 3, from * 3 + 3), rest[i] * 3));
      if (breeds(candidate)) reordered = candidate;
    }
    return moved && reordered ? { moved, reordered } : null;
  };
  const mean = (values: number[]) => (values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null);
  /** Crosses the same pairs, with the same blocks, once per version of the second program. */
  const cross = (a: Program[], b: Program[], s: number) => {
    const rng = new Rng(s);
    const ready = b.flatMap((program) => {
      const versions = rewrite(program, rng);
      return versions ? [{ ...program, versions }] : [];
    });
    if (a.length === 0 || ready.length === 0) return null;
    const names = ['intact', 'moved', 'reordered', 'aligned', 'self', 'selfMoved', 'selfReordered'] as const;
    const fertile = Object.fromEntries(names.map((n) => [n, 0]));
    const vitalKept: Record<string, number> = Object.fromEntries(names.map((n) => [n, 0]));
    /** For each pair, the turn of the second program that puts most vital instructions of both where the other has them. */
    const best = new Map<string, Genome>();
    const both = (p: Program, q: Program, version: Genome, by: number) => {
      const [mine, n] = [meaning(version), q.does.length];
      return (kept(p.does, p.vital, mine) + kept(mine, q.vital.map((i) => (i - by + n) % n), p.does)) / 2;
    };
    for (let i = 0; i < HYBRIDS; i++) {
      const [x, y] = [rng.below(a.length), rng.below(ready.length)];
      const [p, q] = [a[x], ready[y]];
      const key = `${x},${y}`;
      if (!best.has(key)) {
        const turns = q.does.map((_, by) => ({ g: turn(q.genome, by), by })).filter(({ g }) => breeds(g));
        best.set(key, turns.map((t) => ({ ...t, share: both(p, q, t.g, t.by) })).reduce((m, t) => (t.share > m.share ? t : m)).g);
      }
      const block = rng.below(2 ** 31);
      const pairs: Record<string, [Program, Genome]> = {
        intact: [p, q.genome], moved: [p, q.versions.moved], reordered: [p, q.versions.reordered], aligned: [p, best.get(key)!],
        self: [q, q.genome], selfMoved: [q, q.versions.moved], selfReordered: [q, q.versions.reordered],
      };
      for (const n of names) {
        const [one, other] = pairs[n];
        const luck = new Rng(block);
        if (breeds(i % 2 ? mix(one.genome, other, luck) : mix(other, one.genome, luck))) fertile[n]++;
        vitalKept[n] += kept(one.does, one.vital, meaning(other)) / HYBRIDS;
      }
    }
    const same = (v: 'moved' | 'reordered') => mean(ready.map((q) => kept(q.does, q.does.map((_, i) => i), meaning(q.versions[v]))));
    return { hybrids: HYBRIDS, programs: [a.length, b.length, ready.length], vital: mean(b.map((q) => q.vital.length)), length: mean(b.map((q) => q.does.length)), fertile, vitalKept, unchanged: { moved: same('moved'), reordered: same('reordered') } };
  };
  /** Each use has its own seeds, ten per world. */
  const seeds = (use: number) => (seed * 10 + use) * 10;
  const past = advance(stockedWorld(base, seed), new Rng(seed + 1_000_000), PAST, SETTLED);
  const arms = Object.fromEntries(Object.entries(ARMS).map(([name, mixing]) => {
    // The same founders in both versions.
    const sisters = [1, 2].map((i) => {
      const config = { ...base, ...mixing, founders: EACH };
      const world = new World(config, seeds(i), []);
      if (past.length) {
        const founders = pickGenomes(past, EACH, new Rng(seeds(i)));
        scatter(world, config, (founder) => founders[founder]);
      }
      return { world, luck: new Rng(seeds(i) + 1_000_000) };
    });
    const [a, b] = sisters.map(({ world, luck }, i) => read(advance(world, luck, APART), new Rng(seeds(8) + i)));
    return [name, cross(a, b, seeds(9))];
  }));
  writeFileSync(`${target}.tmp`, JSON.stringify({ seed, arms }));
  renameSync(`${target}.tmp`, target);
}
