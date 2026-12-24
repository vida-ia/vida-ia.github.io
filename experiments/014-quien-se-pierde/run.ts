/** Usage: run.ts --list prints the worlds; run.ts WORLD runs one, skipping it if already done. */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, readOrganisms, writeOrganisms } from '../../src/io/files.ts';
import { fromHex } from '../../src/sim/genome.ts';
import { sample } from '../../src/sim/metrics.ts';
import { duel } from '../duel.ts';
import { FOUNDERS } from '../founders.ts';
import { OriginCounter, armSight, sightState } from '../motif.ts';
import { stockedWorld } from '../stocked.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

if (process.argv[2] === '--list') {
  for (let seed = 13001; seed <= 13080; seed++) console.log(seed);
} else {
  const seed = Number(process.argv[2]);
  const { worlds }: { worlds: { seed: number; arm: string; emergedBy: number | null }[] } =
    JSON.parse(readFileSync(path('../013-vista-de-serie/results.json'), 'utf8'));
  const known = worlds.find((w) => w.seed === seed && w.arm === 'sighted');
  if (!known) throw new Error('usage: run.ts --list | WORLD');
  const out = path('../../runs/014');
  const target = `${out}/${seed}.json`;
  if (!existsSync(target)) {
    mkdirSync(out, { recursive: true });
    const config = loadConfig(path('../baseline.json'));
    const reference = JSON.parse(readFileSync(path(`../../runs/013/${seed}.json`), 'utf8')).samples;
    const world = stockedWorld(config, seed, FOUNDERS.sighted);
    const counter = new OriginCounter(world);
    const history: { tick: number; ready: number; armed: number }[] = [];
    while (world.tick < 50_000) {
      world.step();
      counter.update();
      const { tick } = world;
      if (tick % 20_000 === 0) {
        const { founderCounts, ...row } = sample(world);
        assert.deepEqual(row, reference[tick / 20_000 - 1], 'must reproduce experiment 013');
      }
      if (tick % 5_000 === 0) {
        const total = world.organisms().length;
        history.push({ tick, ready: counter.count('ready') / total, armed: counter.count('armed') / total });
      }
      if (tick === 5_000) writeOrganisms(`${out}/${seed}-5000.jsonl`, world);
    }
    const records = readOrganisms(`${out}/${seed}-5000.jsonl`);
    const readyAtDuel = records.filter((r) => sightState(fromHex(r.genome)) === 'ready').length / records.length;
    const armedShares = known.emergedBy === null && readyAtDuel >= 0.1
      ? Array.from({ length: 12 }, (_, i) => 1 - duel(config, i + 1, records, armSight, { settle: 1_000, ticks: 10_000 }))
      : null;
    writeFileSync(`${target}.tmp`, JSON.stringify({ seed, emergedBy: known.emergedBy, origins: counter.ticks, history, armedShares }));
    renameSync(`${target}.tmp`, target);
  }
}
