/** Preregistered analysis: needs seeds 90001 to 90200 of runs/090; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Group { living: number; copies: number | null; sterile: number | null; old: number | null }
interface Release { plain: Group; placed: Group; mixed: number | null; likeness: number; closest: number }
interface Row { seed: number; old: number; after: number | null; early: Release | null; late: Release | null }
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/090/${90_001 + i}.json`), 'utf8')));
type Valid = Row & { early: Release & { mixed: number }; late: Release & { mixed: number } };
/** Both improvements were found and both duels finished. */
const valid = rows.filter((r): r is Valid => r.early !== null && r.late !== null && r.early.mixed !== null && r.late.mixed !== null);
const undone = (r: { mixed: number }) => r.mixed <= 0.25;
const gained = (r: { mixed: number }) => r.mixed >= 0.75;
const versus = (some: Valid[], first: (r: Valid) => boolean, second: (r: Valid) => boolean) => {
  const [wins, losses] = [some.filter(first).length, some.filter(second).length];
  return { wins, losses, p: wins + losses ? binomialP(wins, wins + losses) : 1 };
};
/** Mixing does better with the early improvement than with the late one, against the opposite. */
const better = (some: Valid[]) => versus(some, (r) => r.early.mixed > r.late.mixed, (r) => r.early.mixed < r.late.mixed);
const when = ['early', 'late'] as const;
/** Worlds where, with one parent, both improvements take over from the old population. */
const strong = valid.filter((r) => when.every((w) => (r[w].plain.old ?? 0) >= 0.9));
const summary = {
  valid: valid.length,
  main1: better(valid),
  main2: versus(valid, (r) => gained(r.early) && !gained(r.late), (r) => gained(r.late) && !gained(r.early)),
  secondary: {
    undone: versus(valid, (r) => undone(r.late) && !undone(r.early), (r) => undone(r.early) && !undone(r.late)),
    earlyGainedAgainstUndone: versus(valid, (r) => gained(r.early), (r) => undone(r.early)),
    strongOnly: { worlds: strong.length, ...better(strong) },
    ...Object.fromEntries(when.map((w) => [w, {
      undone: valid.filter((r) => undone(r[w])).length, gained: valid.filter((r) => gained(r[w])).length,
      equal: valid.filter((r) => r[w].mixed === 0.5).length, closest: median(valid.map((r) => r[w].closest)),
      likeness: median(valid.map((r) => r[w].likeness)),
    }])),
    after: median(valid.map((r) => r.after!)),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
