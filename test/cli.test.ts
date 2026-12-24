import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ANCESTOR } from '../src/sim/ancestor.ts';
import { disassemble, toHex } from '../src/sim/genome.ts';
import { baseline } from './helpers.ts';

const CLI = fileURLToPath(new URL('../src/cli.ts', import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'vida-'));
after(() => rmSync(root, { recursive: true }));

let files = 0;
const file = (content: string) => {
  const path = join(root, `file-${files++}`);
  writeFileSync(path, content);
  return path;
};
const small = { ...baseline, width: 16, height: 16, packetsPerTick: 8, founders: 10 };
const config = file(JSON.stringify(small));
const read = (dir: string, name: string) => readFileSync(join(dir, name), 'utf8');

function cli(...args: string[]): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    execFile(process.execPath, [CLI, ...args], (error, stdout, stderr) => {
      resolve({ code: error ? Number(error.code) : 0, stdout, stderr });
    });
  });
}
const run = (out: string, ...extra: string[]) =>
  cli('run', '--config', config, '--seed', '7', '--ticks', '250', '--out', join(root, out), ...extra);
const fails = async (result: ReturnType<typeof cli>, message: RegExp) => {
  const { code, stderr } = await result;
  assert.equal(code, 1);
  assert.match(stderr, message);
  assert.doesNotMatch(stderr, /\n\s+at /, 'no stack trace');
};

describe('cli', { concurrency: 4 }, () => {
  test('run is byte-for-byte deterministic', async () => {
    const results = await Promise.all([run('d1', '--dump-every', '100'), run('d2', '--dump-every', '100')]);
    assert.deepEqual(results.map((r) => r.code), [0, 0]);
    const [a, b] = [join(root, 'd1'), join(root, 'd2')];
    const names = readdirSync(a).sort();
    assert.deepEqual(names, ['metrics.csv', 'organisms-100.jsonl', 'organisms-200.jsonl', 'organisms.jsonl', 'run.json']);
    assert.deepEqual(readdirSync(b).sort(), names);
    for (const name of names) assert.equal(read(a, name), read(b, name), name);
  });

  test('run writes the expected files', async () => {
    assert.equal((await run('files')).code, 0);
    const dir = join(root, 'files');
    assert.deepEqual(readdirSync(dir).sort(), ['metrics.csv', 'organisms.jsonl', 'run.json']);
    assert.deepEqual(JSON.parse(read(dir, 'run.json')), { config: small, seed: 7, ticks: 250 });
    const [header, ...rows] = read(dir, 'metrics.csv').trimEnd().split('\n').map((line) => line.split(','));
    assert.equal(header[0], 'tick');
    assert.equal(header.at(-1), 'founderCounts');
    assert.deepEqual(rows.map((row) => row[0]), ['0', '100', '200', '250']);
    assert.equal(rows[0].at(-1), '0:1;1:1;2:1;3:1;4:1;5:1;6:1;7:1;8:1;9:1');
    assert.equal(rows[0][header.indexOf('meanGenomeLength')], '11.000000');
    const organisms = read(dir, 'organisms.jsonl').trimEnd().split('\n').map((line) => JSON.parse(line));
    assert.equal(organisms.length, Number(rows.at(-1)?.[1]));
    assert.deepEqual(Object.keys(organisms[0]), ['id', 'parentId', 'founder', 'generation', 'energy', 'cell', 'genome']);
  });

  test('last row is not duplicated and sampling is configurable', async () => {
    await run('rows', '--sample-every', '125');
    const rows = read(join(root, 'rows'), 'metrics.csv').trimEnd().split('\n').slice(1);
    assert.deepEqual(rows.map((row) => row.split(',')[0]), ['0', '125', '250']);
  });

  test('no-mutation is recorded and applied', async () => {
    await run('still', '--no-mutation');
    const dir = join(root, 'still');
    assert.equal(JSON.parse(read(dir, 'run.json')).config.byteMutationRate, 0);
    const genomes = read(dir, 'organisms.jsonl').trimEnd().split('\n').map((line) => JSON.parse(line).genome);
    assert.deepEqual([...new Set(genomes)], [toHex(ANCESTOR)]);
  });

  test('refuses a non-empty out dir', async () => {
    await run('taken');
    const before = read(join(root, 'taken'), 'metrics.csv');
    await fails(run('taken', '--seed', '8'), /not empty/);
    assert.equal(read(join(root, 'taken'), 'metrics.csv'), before);
  });

  test('rejects bad arguments', async () => {
    const out = join(root, 'never');
    const args = (change: Record<string, string | null>) =>
      Object.entries({ '--config': config, '--seed': '1', '--ticks': '10', '--out': out, ...change })
        .flatMap(([key, value]) => (value === null ? [] : [`${key}=${value}`]));
    await Promise.all([
      fails(cli('run', ...args({ '--seed': 'abc' })), /--seed/),
      fails(cli('run', ...args({ '--seed': '-1' })), /--seed/),
      fails(cli('run', ...args({ '--seed': '4294967296' })), /--seed/),
      fails(cli('run', ...args({ '--ticks': '-5' })), /--ticks/),
      fails(cli('run', ...args({ '--sample-every': '0' })), /--sample-every/),
      fails(cli('run', ...args({ '--config': null })), /--config/),
      fails(cli('run', ...args({ '--sed': '1' })), /--sed/),
      fails(cli('fly'), /fly/),
      fails(cli(), /usage/i),
    ]);
    assert.ok(!readdirSync(root).includes('never'));
  });

  test('invalid config names file and key', async () => {
    const typo = file(JSON.stringify({ ...small, packetPerTick: 1 }));
    const broken = file('{');
    const base = ['--seed', '1', '--ticks', '1', '--out', join(root, 'never2')];
    await fails(cli('run', '--config', typo, ...base), /file-\d+.*packetPerTick/);
    await fails(cli('run', '--config', broken, ...base), /file-\d+/);
    await fails(cli('run', '--config', join(root, 'missing.json'), ...base), /missing\.json/);
  });

  test('extinction is a normal end', async () => {
    const barren = file(JSON.stringify({ ...small, packetsPerTick: 0 }));
    const dir = join(root, 'extinct');
    const result = await cli('run', '--config', barren, '--seed', '1', '--ticks', '5000', '--out', dir);
    assert.equal(result.code, 0);
    const last = read(dir, 'metrics.csv').trimEnd().split('\n').at(-1)?.split(',') ?? [];
    assert.ok(Number(last[0]) > 0 && Number(last[0]) < 5000);
    assert.equal(last[1], '0');
    assert.equal(read(dir, 'organisms.jsonl'), '');
    assert.match(result.stdout, new RegExp(`extinct at tick ${last[0]}\\b`));
  });

  test('compete prints JSON and accepts dumps', async () => {
    await run('dump');
    const { code, stdout } = await cli('compete', '--config', config, '--seed', '1', '--ticks', '200',
      '--a', join(root, 'dump', 'organisms.jsonl'), '--b', 'ancestor', '--count', '5');
    assert.equal(code, 0);
    const result = JSON.parse(stdout);
    assert.deepEqual(Object.keys(result), ['a', 'b', 'ticks']);
    assert.equal(result.ticks, 200);
  });

  test('compete rejects empty and malformed dumps', async () => {
    const base = ['compete', '--config', config, '--seed', '1', '--ticks', '10', '--b', 'ancestor', '--a'];
    await fails(cli(...base, file('')), /file-\d+.*no organisms/);
    await fails(cli(...base, file('{"id":1}\n')), /file-\d+.*line 1/);
    await fails(cli(...base, file('nope\n')), /file-\d+.*line 1/);
  });

  test('disasm reads hex and dumps', async () => {
    const dump = file(`${JSON.stringify({ id: 42, genome: toHex(ANCESTOR) })}\n`);
    const [hex, byId] = await Promise.all([
      cli('disasm', '--genome', toHex(ANCESTOR)), cli('disasm', '--file', dump, '--id', '42'),
    ]);
    assert.equal(hex.stdout, `${disassemble(ANCESTOR)}\n`);
    assert.equal(byId.stdout, hex.stdout);
    await fails(cli('disasm', '--file', dump, '--id', '43'), /43/);
    await fails(cli('disasm', '--genome', 'zz'), /genome/);
    await fails(cli('disasm'), /--genome/);
  });
});
