/** Preregistered analysis: needs worlds 30017 to 30060 and controls 31001 to 31040 of runs/031; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Kind = 'skittish' | 'frozen' | 'original';
interface Sowing { seed: number; skipped?: string; length: number; at: number; original: number; skittish: number; frozen: number; theft: number; totals: Record<Kind, number> }
const read = (from: number, count: number): Sowing[] =>
  Array.from({ length: count }, (_, i) => JSON.parse(readFileSync(path(`../../runs/031/${from + i}.json`), 'utf8')));

const versus = (group: Sowing[], rival: Kind) => {
  const decided = group.filter((w) => w.totals.skittish !== w.totals[rival]);
  const wins = decided.filter((w) => w.totals.skittish > w.totals[rival]).length;
  const share = median(decided.map((w) => w.totals.skittish / (w.totals.skittish + w.totals[rival])));
  return { wins, of: decided.length, p: binomialP(wins, decided.length), medianShare: share };
};
const describe = (group: Sowing[]) => ({
  worlds: group.length, original: versus(group, 'original'), frozen: versus(group, 'frozen'),
  medianTurns: { original: median(group.map((w) => w.original)), skittish: median(group.map((w) => w.skittish)), frozen: median(group.map((w) => w.frozen)) },
  medianTheft: median(group.map((w) => w.theft)),
});

const worlds = read(30_017, 44);
const controls = read(31_001, 40);
const usable = worlds.filter((w) => !w.skipped);
const summary = {
  skipped: worlds.filter((w) => w.skipped).map(({ seed, skipped }) => ({ seed, skipped })),
  evolved: describe(usable), founders: describe(controls),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds, controls })}\n`);
