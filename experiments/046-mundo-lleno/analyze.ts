/** Preregistered analysis: crosses runs/045 with runs/046, seeds 45001 to 45090; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Duels { doublings: number[]; lastAgainstFirst: number; itself: number; lastAgainstFirstWithoutMutation: number }
const rows = Array.from({ length: 90 }, (_, i) => {
  const [before, full] = ['045', '046'].map((run) => JSON.parse(readFileSync(path(`../../runs/${run}/${45_001 + i}.json`), 'utf8')).duels);
  return { seed: 45_001 + i, before: before.lastAgainstFirst as number, full: full as Duels };
});
const valid = rows.filter(({ full }) =>
  [...full.doublings, full.lastAgainstFirst, full.itself, full.lastAgainstFirstWithoutMutation].every((share) => share !== null));
/** In how many worlds a value is above its reference; ties are left out. */
const above = (values: number[], reference: number) => {
  const decided = values.filter((v) => v !== reference);
  const wins = decided.filter((v) => v > reference).length;
  return { worlds: decided.length, wins, median: median(values), p: binomialP(wins, decided.length) };
};
/** Changes of winner between two ways of holding the same duel. */
const changes = (from: (r: (typeof valid)[number]) => number, to: (r: (typeof valid)[number]) => number) => {
  const gained = valid.filter((r) => from(r) <= 0.5 && to(r) > 0.5).length;
  const lost = valid.filter((r) => from(r) > 0.5 && to(r) <= 0.5).length;
  return { gained, lost, p: gained + lost ? binomialP(gained, gained + lost) : 1 };
};
const clearLosers = valid.filter((r) => r.before < 0.4);
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.full.itself), 0.5),
  fullAgainst045: changes((r) => r.before, (r) => r.full.lastAgainstFirst),
  stillImproving: above(valid.map((r) => r.full.doublings[3]), 0.5),
  slowingDown: above(valid.map((r) => r.full.doublings[0] - r.full.doublings[3]), 0),
  accumulated: above(valid.map((r) => r.full.lastAgainstFirst), 0.5),
  clearLosers: { worlds: clearLosers.length, nowWin: clearLosers.filter((r) => r.full.lastAgainstFirst > 0.5).length,
    stillClear: clearLosers.filter((r) => r.full.lastAgainstFirst < 0.4).length },
  withoutMutation: above(valid.map((r) => r.full.lastAgainstFirstWithoutMutation), 0.5),
  mutation: changes((r) => r.full.lastAgainstFirstWithoutMutation, (r) => r.full.lastAgainstFirst),
  doublings: [0, 1, 2, 3].map((i) => above(valid.map((r) => r.full.doublings[i]), 0.5)),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
