/** Usage: run.ts [toothless]. With "SEED test|control|toothless" it runs a single series (worker). */
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { compete, pickGenomes } from '../../src/sim/compete.ts';
import { fromHex } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median } from '../stats.ts';
import { disarm } from '../disarm.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const [first, kind] = process.argv.slice(2);

if (kind) {
  const world = first;
  const loaded = loadConfig(path('../baseline.json'));
  // With a bite of 1 the attacker gains floor(1 / 2) = 0.
  const config = kind === 'toothless' ? { ...loaded, bite: 1 } : loaded;
  const pool = readOrganisms(path(`../../runs/001/baseline-${world}.jsonl`)).map((r) => fromHex(r.genome));
  const shares = Array.from({ length: 40 }, (_, i) => {
    const seed = i + 1;
    const originals = pickGenomes(pool, 50, new Rng(seed));
    const rivals = kind === 'control' ? originals : originals.map(disarm);
    const swapped = seed % 2 === 0;
    const { a, b } = swapped
      ? compete(config, seed, rivals, originals, 10_000)
      : compete(config, seed, originals, rivals, 10_000);
    return (swapped ? b : a) / (a + b);
  });
  const wins = shares.filter((share) => share > 0.5).length;
  const decided = shares.filter((share) => share !== 0.5).length;
  console.log(JSON.stringify({ world: Number(world), kind, wins, decided, p: binomialP(wins, decided), medianShare: median(shares), shares }));
} else {
  const kinds = first === 'toothless' ? ['toothless'] : ['test', 'control'];
  const output = first === 'toothless' ? './results-toothless.json' : './results.json';
  const series = [2011, 2030, 2038].flatMap((seed) => kinds.map((k) => [`${seed}`, k]));
  const results = await Promise.all(series.map(async (args) => {
    const { stdout } = await promisify(execFile)(process.execPath, [path('./run.ts'), ...args]);
    return JSON.parse(stdout);
  }));
  writeFileSync(path(output), `[\n${results.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
  for (const { shares, ...summary } of results) console.log(JSON.stringify(summary));
}
