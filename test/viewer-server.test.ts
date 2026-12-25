import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { stockedWorld } from '../experiments/stocked.ts';
import { createViewer, parsePort } from '../src/viewer/server.ts';
import { baseline } from './helpers.ts';

const server = createViewer();
let port = 0;
before(async () => {
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  port = (server.address() as AddressInfo).port;
});
after(() => server.close());

/** Sends the path untouched; fetch would normalise "..". */
const get = (path: string) => new Promise<{ status: number; type: string; body: string }>((resolve, reject) => {
  request({ host: '127.0.0.1', port, path }, (res) => {
    let body = '';
    res.on('data', (chunk) => { body += chunk; });
    res.on('end', () => resolve({ status: res.statusCode!, type: res.headers['content-type'] ?? '', body }));
  }).on('error', reject).end();
});

test('serves the simulator as JavaScript that behaves like the original', async () => {
  const files = ['rng', 'config', 'genome', 'ancestor', 'interpreter', 'mixing', 'mutation', 'world'].map((n) => `src/sim/${n}.ts`);
  const dir = mkdtempSync(join(tmpdir(), 'vidaia-'));
  try {
    writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
    for (const file of [...files, 'experiments/stocked.ts']) {
      const { status, type, body } = await get(`/${file}`);
      assert.equal(status, 200, file);
      assert.match(type, /javascript/);
      assert.doesNotMatch(body, /^(export )?(interface|type) /m);
      const target = join(dir, file.replace(/\.ts$/, '.js'));
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, body.replaceAll(".ts'", ".js'"));
    }
    const served: { stockedWorld: typeof stockedWorld } = await import(pathToFileURL(join(dir, 'experiments/stocked.js')).href);
    const small = { ...baseline, width: 32, height: 32, packetsPerTick: 25, founders: 20 };
    const [a, b] = [served.stockedWorld(small, 3), stockedWorld(small, 3)];
    for (let i = 0; i < 1000; i++) { a.step(); b.step(); }
    assert.deepEqual(a.totals, b.totals);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('serves only the files of the viewer', async () => {
  assert.equal((await get('/experiments/baseline.json')).status, 200);
  // The recorded populations are not in the repository, so they may be missing.
  const file = '/runs/016/16001-theft.jsonl';
  assert.equal((await get(file)).status, existsSync(new URL(`..${file}`, import.meta.url)) ? 200 : 404);
  for (const path of [
    '/package.json', '/runs/013/13006.json', '/runs/016/16001.json', '/runs/016/16001-other.jsonl', '/runs/016/../001/baseline-2030.jsonl', '/runs/001/baseline-2011.jsonl', '/experiments/accept.ts', '/src/io/files.ts', '/src/sim/', '/src/viewer/nothing.ts',
    '/src/viewer/../../package.json', '/src/viewer/%2e%2e/%2e%2e/package.json', '/src/viewer/..%2f..%2fpackage.json',
    '/src/viewer/..%5c..%5cpackage.json', '/%', '//package.json',
  ]) assert.equal((await get(path)).status, 404, path);
});

test('parsePort accepts a valid port only', () => {
  assert.equal(parsePort([]), 4173);
  assert.equal(parsePort(['--port', '5000']), 5000);
  for (const bad of [['--port'], ['--port', 'x'], ['--port', '70000'], ['--prot', '1']]) assert.throws(() => parsePort(bad), /--port/);
});
