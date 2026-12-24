import { readFileSync, writeFileSync } from 'node:fs';
import { parseConfig } from '../sim/config.ts';
import type { SimConfig } from '../sim/config.ts';
import { fromHex, toHex } from '../sim/genome.ts';
import type { Sample } from '../sim/metrics.ts';
import type { World } from '../sim/world.ts';

export interface OrganismRecord {
  id: number;
  parentId: number | null;
  founder: number;
  generation: number;
  energy: number;
  cell: number;
  genome: string;
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export function loadConfig(path: string): SimConfig {
  try {
    return parseConfig(JSON.parse(readFileSync(path, 'utf8')));
  } catch (error) {
    throw new Error(`invalid config ${path}: ${message(error)}`);
  }
}

export function readOrganisms(path: string): OrganismRecord[] {
  const lines = readFileSync(path, 'utf8').split('\n').filter((line) => line.trim() !== '');
  return lines.map((line, i) => {
    try {
      const record = JSON.parse(line) as OrganismRecord;
      fromHex(record.genome ?? '');
      return record;
    } catch (error) {
      throw new Error(`invalid dump ${path}, line ${i + 1}: ${message(error)}`);
    }
  });
}

export function writeOrganisms(path: string, world: World): void {
  const lines = world.organisms().map(({ id, parentId, founder, generation, energy, cell, genome }) => {
    const record: OrganismRecord = { id, parentId, founder, generation, energy, cell, genome: toHex(genome) };
    return `${JSON.stringify(record)}\n`;
  });
  writeFileSync(path, lines.join(''));
}

const DECIMALS = new Set<keyof Sample>(['meanGenomeLength', 'shannon']);

export function csvHeader(sample: Sample): string {
  return `${Object.keys(sample).join(',')}\n`;
}

export function csvRow(sample: Sample): string {
  const cells = (Object.keys(sample) as (keyof Sample)[]).map((key) => {
    const value = sample[key];
    // Integer-like keys are iterated in ascending order, so founders come out sorted.
    if (typeof value === 'object') return Object.entries(value).map(([id, n]) => `${id}:${n}`).join(';');
    return DECIMALS.has(key) ? value.toFixed(6) : String(value);
  });
  return `${cells.join(',')}\n`;
}
