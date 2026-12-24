/** Usage: run.ts SEED. Challenges one population of experiment 017 with and without pushes, skipping it if done. */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { World } from '../../src/sim/world.ts';
import { ResidentsDied, challenge } from '../challenge.ts';
import { disarm } from '../disarm.ts';
import { INVADER } from '../invade.ts';
import { avoider, nudger } from '../nudge.ts';
import { profile } from './traits.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const population = Number(process.argv[2]);
if (!Number.isInteger(population)) throw new Error('usage: run.ts SEED');
const out = path('../../runs/018');
const target = `${out}/${population}.json`;
const TIMES = { settle: 2_000, ticks: 1_000 };
const ARMS = {
  none: () => () => 0,
  random: (seed: number) => nudger(0.3, seed),
  avoid: (seed: number) => avoider(1, seed),
};

if (!existsSync(target)) {
  mkdirSync(out, { recursive: true });
  const config = loadConfig(path('../baseline.json'));
  const genomes = (file: string) => readOrganisms(path(`../../runs/${file}.jsonl`)).map((r) => fromHex(r.genome));
  const residents = genomes(`017/${population}-harmless`).map(disarm);
  const thieves = genomes('001/baseline-2030');
  const harmless = thieves.map(disarm);

  const trial = (seed: number, arm: keyof typeof ARMS) => {
    let pushes = 0;
    let exposure = 0;
    const face = (enemies: typeof thieves, count: boolean) => {
      const push = ARMS[arm](seed);
      const { x, y } = challenge(config, seed, residents, residents, enemies, TIMES, (world: World) => {
        const present = count ? world.organisms().filter((o) => o.founder !== INVADER).length : 0;
        const pushed = push(world);
        if (count) { pushes += pushed; exposure += present; }
      });
      return x + y;
    };
    return { armed: face(thieves, true), control: face(harmless, false), pushes, exposure };
  };
  let result: object;
  try {
    const trials = (arm: keyof typeof ARMS) => [1, 2, 3, 4].map((seed) => trial(seed, arm));
    const arms = { none: trials('none'), random: trials('random'), avoid: trials('avoid') };
    result = { population, alive: true, traits: [1, 2].map((seed) => profile(config, seed, residents)), ...arms };
  } catch (error) {
    if (!(error instanceof ResidentsDied)) throw error;
    result = { population, alive: false };
  }
  writeFileSync(`${target}.tmp`, JSON.stringify(result));
  renameSync(`${target}.tmp`, target);
}
