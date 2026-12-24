import { appendFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { csvHeader, csvRow, loadConfig, readOrganisms, writeOrganisms } from './io/files.ts';
import { ANCESTOR } from './sim/ancestor.ts';
import { compete, pickGenomes } from './sim/compete.ts';
import { withoutMutation } from './sim/config.ts';
import { disassemble, fromHex } from './sim/genome.ts';
import type { Genome } from './sim/genome.ts';
import { sample } from './sim/metrics.ts';
import { Rng } from './sim/rng.ts';
import { World } from './sim/world.ts';

const USAGE = `Usage:
  run     --config F --seed N --ticks N --out DIR [--sample-every 100] [--dump-every N] [--no-mutation]
  compete --config F --seed N --ticks N --a F.jsonl|ancestor --b F.jsonl|ancestor [--count 50]
  disasm  --genome HEX | --file F.jsonl --id N`;

const MAX_SEED = 2 ** 32 - 1;
const text = { type: 'string' } as const;

function required(value: string | undefined, name: string): string {
  if (value === undefined || value === '') throw new Error(`missing --${name}`);
  return value;
}

function integer(value: string | undefined, name: string, min: number, max = Number.MAX_SAFE_INTEGER): number {
  const raw = required(value, name);
  const n = Number(raw);
  if (!/^\d+$/.test(raw) || n < min || n > max) {
    throw new Error(`--${name} must be an integer between ${min} and ${max}, got "${raw}"`);
  }
  return n;
}

function runCommand(args: string[]): void {
  const { values } = parseArgs({
    args,
    options: {
      config: text, seed: text, ticks: text, out: text,
      'sample-every': { ...text, default: '100' },
      'dump-every': text,
      'no-mutation': { type: 'boolean', default: false },
    },
  });
  const loaded = loadConfig(required(values.config, 'config'));
  const config = values['no-mutation'] ? withoutMutation(loaded) : loaded;
  const seed = integer(values.seed, 'seed', 0, MAX_SEED);
  const ticks = integer(values.ticks, 'ticks', 1);
  const sampleEvery = integer(values['sample-every'], 'sample-every', 1);
  const dumpEvery = values['dump-every'] === undefined ? Infinity : integer(values['dump-every'], 'dump-every', 1);
  const out = required(values.out, 'out');
  if (existsSync(out) && readdirSync(out).length > 0) throw new Error(`output directory is not empty: ${out}`);

  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'run.json'), `${JSON.stringify({ config, seed, ticks }, null, 2)}\n`);
  const world = new World(config, seed, Array(config.founders).fill(ANCESTOR));
  const metrics = join(out, 'metrics.csv');
  const first = sample(world);
  writeFileSync(metrics, csvHeader(first) + csvRow(first));
  let done = false;
  while (!done) {
    world.step();
    done = world.tick === ticks || world.organisms().length === 0;
    if (done || world.tick % sampleEvery === 0) appendFileSync(metrics, csvRow(sample(world)));
    if (world.tick % dumpEvery === 0) writeOrganisms(join(out, `organisms-${world.tick}.jsonl`), world);
  }
  writeOrganisms(join(out, 'organisms.jsonl'), world);
  const population = world.organisms().length;
  console.log(population === 0 ? `extinct at tick ${world.tick}` : `tick ${world.tick}: population ${population}`);
}

function competeCommand(args: string[]): void {
  const { values } = parseArgs({
    args,
    options: { config: text, seed: text, ticks: text, a: text, b: text, count: { ...text, default: '50' } },
  });
  const config = loadConfig(required(values.config, 'config'));
  const seed = integer(values.seed, 'seed', 0, MAX_SEED);
  const ticks = integer(values.ticks, 'ticks', 1);
  const count = integer(values.count, 'count', 1);
  const rng = new Rng(seed);
  const group = (source: string): Genome[] => {
    if (source === 'ancestor') return Array(count).fill(ANCESTOR);
    const pool = readOrganisms(source).map((record) => fromHex(record.genome));
    if (pool.length === 0) throw new Error(`${source} has no organisms`);
    return pickGenomes(pool, count, rng);
  };
  const a = group(required(values.a, 'a'));
  const b = group(required(values.b, 'b'));
  console.log(JSON.stringify(compete(config, seed, a, b, ticks)));
}

function disasmCommand(args: string[]): void {
  const { values } = parseArgs({ args, options: { genome: text, file: text, id: text } });
  let hex = values.genome;
  if (hex === undefined) {
    if (values.file === undefined) throw new Error('missing --genome, or --file with --id');
    const id = integer(values.id, 'id', 0);
    hex = readOrganisms(values.file).find((record) => record.id === id)?.genome;
    if (hex === undefined) throw new Error(`no organism with id ${id} in ${values.file}`);
  }
  console.log(disassemble(fromHex(hex)));
}

const COMMANDS = new Map([['run', runCommand], ['compete', competeCommand], ['disasm', disasmCommand]]);

try {
  const [name, ...args] = process.argv.slice(2);
  if (name === undefined) throw new Error(USAGE);
  const command = COMMANDS.get(name);
  if (!command) throw new Error(`unknown command: ${name}\n${USAGE}`);
  command(args);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
