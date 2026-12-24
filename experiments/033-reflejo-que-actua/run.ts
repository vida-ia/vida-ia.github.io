/** Usage: run.ts SEED. Seeds up to 35999 name an evolved world of runs/030; higher ones, a world of armed founders. Skips it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { World } from '../../src/sim/world.ts';
import { FOUNDERS } from '../founders.ts';
import { freeRegisters } from '../implant.ts';
import { stockedWorld } from '../stocked.ts';
import { KINDS, sow } from '../031-siembra/sow.ts';
import { workingPlace } from './place.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const seed = Number(process.argv[2]);
if (!Number.isInteger(seed)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/033');
const target = `${out}/${seed}.json`;
const CHOOSING = Array.from({ length: 40 }, (_, i) => i);
const CHECKING = Array.from({ length: 200 }, (_, i) => 1_000 + i);
const WORKS = 0.3;
const SETTLE = 1_000;
const TICKS = 5_000;
const SHARE = 0.3;

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = { ...loadConfig(path('../baseline.json')), reproduceBaseCost: 25, lengthCost: 0, upkeepStep: 256 };
  const evolved = seed <= 35_999;
  // Worlds of founders have no history to tell them apart: each one is a single replicate.
  const replicates = evolved ? 4 : 1;
  const records = evolved ? readOrganisms(path(`../../runs/030/${seed}.jsonl`)) : [];
  const start = (replicate: number): World => {
    const worldSeed = seed * 10 + replicate;
    if (!evolved) return stockedWorld(config, worldSeed, FOUNDERS.armed);
    const world = new World(config, worldSeed, []);
    for (const r of records) world.place(fromHex(r.genome), r.cell, r.energy, 0);
    return world;
  };
  // The most common genome with room for the reflex.
  const commonest = (): Genome | null => {
    const copies = new Map<string, number>();
    for (const { genome } of records) copies.set(genome, (copies.get(genome) ?? 0) + 1);
    const usable = [...copies].filter(([genome]) => freeRegisters(fromHex(genome)).length >= 2);
    return usable.length === 0 ? null : fromHex(usable.sort((a, b) => b[1] - a[1])[0][0]);
  };
  const genome = evolved ? commonest() : FOUNDERS.armed;
  const place = genome && workingPlace(config, genome, CHOOSING, CHECKING);
  let result: object = { seed, skipped: genome ? 'unmeasurable' : 'registers' };
  if (place && place.gain < WORKS) {
    const { genomes, ...measures } = place;
    result = { seed, skipped: 'useless', length: genomes.original.length / 3, ...measures };
  } else if (place) {
    const { genomes, ...measures } = place;
    const totals = { skittish: 0, frozen: 0, original: 0 };
    let [stolen, gained] = [0, 0];
    for (let replicate = 0; replicate < replicates; replicate++) {
      const world = start(replicate);
      for (let i = 0; i < SETTLE; i++) world.step();
      const before = { ...world.totals };
      const counts = sow(world, genomes, TICKS, SHARE);
      for (const kind of KINDS) totals[kind] += counts[kind];
      stolen += world.totals.stolen - before.stolen;
      gained += world.totals.stolen - before.stolen + world.totals.eaten - before.eaten;
    }
    result = { seed, length: genomes.original.length / 3, ...measures, theft: stolen / gained, totals };
  }
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
