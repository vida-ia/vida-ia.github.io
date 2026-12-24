/** Usage: run.ts --list prints the jobs; run.ts NAME runs one, skipping it if already done. */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms } from '../../src/io/files.ts';
import { withoutMutation } from '../../src/sim/config.ts';
import { OP, disassemble, fromHex } from '../../src/sim/genome.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { withRandomInsertion } from '../insert.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const read = (relative: string) => JSON.parse(readFileSync(path(relative), 'utf8'));
const config = withoutMutation(loadConfig(path('../baseline.json')));

/** NAME is young-SEED, old-SEED or control-SEED. */
function parentOf(name: string): Genome {
  const [kind, seed] = name.split('-');
  if (kind === 'control') {
    const { steps } = read(`../../runs/006/${seed}.json`) as { steps: { genome: string; alone: number }[] };
    return fromHex(steps[steps.findIndex((s) => s.alone > 0.02) - 1].genome);
  }
  const organisms = readOrganisms(path(`../../runs/004/${seed}-${kind === 'young' ? 50_000 : 500_000}.jsonl`));
  const groups = Map.groupBy(organisms, (o) => o.genome);
  return fromHex([...groups].sort((a, b) => b[1].length - a[1].length)[0][0]);
}

function duel(mutant: Genome, parent: Genome, seed: number): { share: number; theft: number } {
  const world = new World(config, seed, [...Array(50).fill(mutant), ...Array(50).fill(parent)]);
  while (world.tick < 2000) world.step();
  const { eaten, stolen } = world.totals;
  while (world.tick < 3000) world.step();
  const taken = world.totals.stolen - stolen;
  const alive = world.organisms();
  return {
    share: alive.filter((o) => o.founder < 50).length / (alive.length || 1),
    theft: taken / (world.totals.eaten - eaten + taken || 1),
  };
}
const passes = ({ share, theft }: { share: number; theft: number }) => share > 0.8 && theft >= 0.02;

const [job] = process.argv.slice(2);
if (job === '--list') {
  for (const seed of [2017, 2030, 2038]) console.log(`control-${seed}`);
  const { worlds } = read('../004-mas-tiempo/results.json') as { worlds: { seed: number; windows: number[] }[] };
  for (const { seed, windows } of worlds) {
    if (windows.every((share) => share < 0.05)) console.log(`young-${seed}\nold-${seed}`);
  }
} else {
  const out = path('../../runs/007');
  const target = `${out}/${job}.json`;
  if (!existsSync(target)) {
    mkdirSync(out, { recursive: true });
    const parent = parentOf(job);
    const rng = new Rng(1);
    const mutants: Genome[] = [];
    for (let at = 0; at < parent.length; at += 3) {
      if (parent[at] % 16 !== OP.ATTACK) mutants.push(parent.with(at, OP.ATTACK));
    }
    const substitutions = mutants.length;
    for (let i = 0; i < 20; i++) mutants.push(withRandomInsertion(parent, OP.ATTACK, rng));
    const doors: { kind: string; share: number; theft: number; genome: string }[] = [];
    mutants.forEach((mutant, i) => {
      const first = duel(mutant, parent, 1);
      if (passes(first) && passes(duel(mutant, parent, 2))) {
        doors.push({ kind: i < substitutions ? 'substitution' : 'insertion', ...first, genome: disassemble(mutant) });
      }
    });
    const sight = parent.some((byte, i) => i % 3 === 0 && byte % 16 === OP.SENSE_ORG);
    writeFileSync(`${target}.tmp`, JSON.stringify({ job, sight, mutants: mutants.length, parent: disassemble(parent), doors }));
    renameSync(`${target}.tmp`, target);
  }
}
