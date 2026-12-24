/** Usage: run.ts --list prints the jobs; run.ts PART THIEF CONDITION runs one, skipping it if already done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { disarm } from '../disarm.ts';
import { invade } from '../invade.ts';

const THIEVES = ['2011', '2030', '2038'];
const CONDITIONS = { A: ['rare-armed', 'neutral', 'rare-disarmed'], B: ['armed', 'disarmed'] };

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const load = (seed: string | number): Genome[] =>
  readOrganisms(path(`../../runs/001/baseline-${seed}.jsonl`)).map((r) => fromHex(r.genome));

const [part, thief, condition] = process.argv.slice(2);
if (part === '--list') {
  for (const p of ['B', 'A'] as const) for (const c of CONDITIONS[p]) for (const t of THIEVES) console.log(p, t, c);
} else {
  const out = path('../../runs/003');
  const target = `${out}/${part}-${thief}-${condition}.json`;
  if (!existsSync(target)) {
    mkdirSync(out, { recursive: true });
    const config = loadConfig(path('../baseline.json'));
    const armed = load(thief);
    const disarmed = armed.map(disarm);
    let rows: { resident: string; seed: number; share: number }[];
    if (part === 'A') {
      const residents = condition === 'rare-armed' ? disarmed : armed;
      const invaders = condition === 'rare-disarmed' ? disarmed : armed;
      rows = Array.from({ length: 40 }, (_, i) =>
        ({ resident: thief, seed: i + 1, share: invade(config, i + 1, residents, invaders) }));
    } else {
      const { worlds } = JSON.parse(readFileSync(path('../001-escasez/results.json'), 'utf8')) as
        { worlds: { arm: string; seed: number; stolenShare: number }[] };
      const honest = worlds.filter((w) => w.arm === 'baseline' && w.stolenShare < 0.05).map((w) => w.seed);
      const invaders = condition === 'armed' ? armed : disarmed;
      rows = honest.flatMap((resident) => {
        const residents = load(resident);
        return [1, 2].map((seed) => ({ resident: `${resident}`, seed, share: invade(config, seed, residents, invaders) }));
      });
    }
    writeFileSync(`${target}.tmp`, JSON.stringify({ part, thief, condition, rows }));
    renameSync(`${target}.tmp`, target);
  }
}
