/** Preregistered analysis: needs seeds 67001 to 67150 of runs/067; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Arm { between: number | null; within: number | null; living: number[]; fromVisitors: (number | null)[] }
const ARMS = ['alone', 'rare', 'often'] as const;
type Name = (typeof ARMS)[number];
type Row = { seed: number; start: number | null } & Record<Name, Arm>;
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [67_981, 12] : [67_001, 150];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/067/${first + i}.json`), 'utf8')));
const valid = rows.filter((r) => r.start !== null && ARMS.every((a) => r[a].between !== null && r[a].within !== null));
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: values.length ? median(values) : null, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
const better = (a: Name, b: Name) => above(valid.map((r) => r[a].between! - r[b].between!));
const describe = (a: Name) => {
  const shares = valid.flatMap((r) => r[a].fromVisitors ?? []).filter((v) => v !== null);
  return {
    between: median(valid.map((r) => r[a].between!)), within: median(valid.map((r) => r[a].within!)),
    /** Whether hybrids still do worse than the children of one sister. */
    gap: above(valid.map((r) => r[a].within! - r[a].between!)),
    mostlySterile: valid.filter((r) => r[a].between! < 0.5).length,
    living: median(valid.flatMap((r) => r[a].living)),
    /** Populations, two per world, and how many are mostly descendants of visitors. */
    populations: shares.length, takenOver: shares.filter((v) => v > 0.5).length,
  };
};
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.alone.within! - r.alone.between!)),
  main1: better('often', 'alone'),
  main2: better('often', 'rare'),
  secondary: { start: median(valid.map((r) => r.start!)), rareVersusAlone: better('rare', 'alone'), alone: describe('alone'), rare: describe('rare'), often: describe('often') },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
