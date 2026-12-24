/** Preregistered analysis: needs worlds 32001 to 32080 and controls 33001 to 33080 of runs/032; writes results.json next to this file.
 * With --control it only looks at the founders. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Kind = 'skittish' | 'frozen' | 'original';
interface Sowing { seed: number; skipped?: string; length: number; at: number; original: number; skittish: number; frozen: number; theft: number; totals: Record<Kind, number> }
const read = (from: number, count: number): Sowing[] =>
  Array.from({ length: count }, (_, i) => JSON.parse(readFileSync(path(`../../runs/032/${from + i}.json`), 'utf8')));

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

const controls = read(33_001, 80);
const founders = describe(controls);
console.log('control', JSON.stringify(founders, null, 1));
if (process.argv[2] !== '--control') {
  if (founders.original.p >= 0.05 || founders.original.wins * 2 <= founders.original.of) throw new Error('the control failed');
  const worlds = read(32_001, 80);
  const usable = worlds.filter((w) => !w.skipped);
  const evolved = describe(usable);
  const gap = (rival: 'original' | 'frozen') => fisherP(evolved[rival].wins, evolved[rival].of, founders[rival].wins, founders[rival].of);
  const summary = {
    skipped: worlds.filter((w) => w.skipped).map(({ seed, skipped }) => ({ seed, skipped })),
    evolved, founders, evolvedAgainstFounders: { original: gap('original'), frozen: gap('frozen') },
  };
  console.log(JSON.stringify(summary, null, 1));
  writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds, controls })}\n`);
}
