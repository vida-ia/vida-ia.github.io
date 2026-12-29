/** Preregistered analysis: needs seeds 91001 to 91200 of runs/091; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['always', 'half', 'tenth'] as const;
type Arm = (typeof ARMS)[number];
interface Group { living: number; copies: number | null; sterile: number | null; old: number | null }
interface Row { seed: number; old: number; improved: boolean; groups: Record<'plain' | Arm, Group> | null; duels: Record<Arm, number | null> | null }
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/091/${91_001 + i}.json`), 'utf8')));
/** The improvement exists, and with one parent it takes over. */
const valid = rows.flatMap((r) => (r.groups && r.duels && (r.groups.plain.old ?? 0) >= 0.9 && ARMS.every((a) => r.duels![a] !== null) ? [{ groups: r.groups, duels: r.duels as Record<Arm, number> }] : []));
const undone = (r: (typeof valid)[number], a: Arm) => r.duels[a] <= 0.25;
/** Worlds where only the second amount of mixing undoes the improvement, against those where only the first does. */
const saves = (a: Arm, b: Arm) => {
  const wins = valid.filter((r) => !undone(r, a) && undone(r, b)).length;
  const losses = valid.filter((r) => undone(r, a) && !undone(r, b)).length;
  return { wins, losses, p: wins + losses ? binomialP(wins, wins + losses) : 1 };
};
const summary = {
  valid: valid.length,
  main1: saves('tenth', 'always'),
  main2: saves('tenth', 'half'),
  secondary: {
    halfAgainstAlways: saves('half', 'always'),
    ...Object.fromEntries(ARMS.map((a) => [a, {
      undone: valid.filter((r) => undone(r, a)).length,
      gained: valid.filter((r) => r.duels[a] >= 0.75).length,
      above: valid.filter((r) => r.duels[a] > 0.5).length,
      below: valid.filter((r) => r.duels[a] < 0.5).length,
      equal: valid.filter((r) => r.duels[a] === 0.5).length,
      exactCopies: median(valid.map((r) => r.groups[a].copies!)),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
