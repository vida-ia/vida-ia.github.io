/** Preregistered analysis: needs seeds 41001 to 41180 of runs/041, with the three histories; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Measure = { crumbs: number; feasts: number; advantage: number } | null;
interface Row { seed: number; history: string; half: Measure; end: Measure }
const read = (history: string): Row[] =>
  Array.from({ length: 180 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/041/${41_001 + i}-${history}.json`), 'utf8')));
const split = (m: Measure) => m !== null && m.advantage >= 0.3;
const rows = { opened: read('opened'), open: read('open'), closed: read('closed') };
const describe = (group: Row[]) => {
  const ended = group.filter((r) => r.end);
  const before = ended.filter((r) => split(r.half));
  return {
    worlds: ended.length, half: before.length, end: ended.filter((r) => split(r.end)).length,
    keptOfHalf: before.filter((r) => split(r.end)).length, medianEnd: median(ended.map((r) => r.end!.advantage)),
  };
};
const [opened, open, closed] = [describe(rows.opened), describe(rows.open), describe(rows.closed)];
// Same seeds: until half way, opened and closed are the same world.
const pairs = rows.opened.map((r, i) => [r, rows.closed[i]] as const).filter(([a, b]) => a.end && b.end);
if (pairs.some(([a, b]) => a.half?.advantage !== b.half?.advantage)) throw new Error('the two histories differ before the barrier is lifted');
const onlyClosed = pairs.filter(([a, b]) => !split(a.end) && split(b.end)).length;
const onlyOpened = pairs.filter(([a, b]) => split(a.end) && !split(b.end)).length;
const summary = {
  opened, open, closed,
  openedAgainstOpen: fisherP(opened.end, opened.worlds, open.end, open.worlds),
  openedAgainstClosed: { onlyClosed, onlyOpened, p: binomialP(onlyClosed, onlyClosed + onlyOpened) },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
