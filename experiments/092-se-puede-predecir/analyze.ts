/** Preregistered analysis: needs seeds 92001 to 92200 of runs/092; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { permutationP, superiority } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['always', 'half', 'tenth'] as const;
type Arm = (typeof ARMS)[number];
interface Group { living: number; copies: number | null; sterile: number | null; old: number | null }
interface Row {
  seed: number; old: number; improved: boolean;
  groups: Record<'plain' | Arm, Group> | null; duels: Record<Arm, number | null> | null; growth: { change: number; ticks: number }[] | null;
}
const rows = Array.from({ length: 200 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/092/${92_001 + i}.json`), 'utf8')));
const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0);
/** With one parent, what is left beats the old population and at least half of it are exact copies of the improved program. */
const valid = rows.flatMap(({ groups, duels, growth }) => (
  groups && duels && growth && (groups.plain.old ?? 0) >= 0.9 && (groups.plain.copies ?? 0) >= 0.5 && ARMS.every((a) => duels[a] !== null)
    ? [{ duels: duels as Record<Arm, number>, speed: total(growth.map((g) => g.change)) / total(growth.map((g) => g.ticks)) }] : []));
const undone = (r: (typeof valid)[number], a: Arm) => r.duels[a] <= 0.25;
/** Chance that an improvement that is not undone grows faster than one that is. */
const predicts = (a: Arm, seed: number) => {
  const [safe, lost] = [valid.filter((r) => !undone(r, a)), valid.filter((r) => undone(r, a))].map((group) => group.map((r) => r.speed));
  if (safe.length === 0 || lost.length === 0) return { safe: safe.length, lost: lost.length, share: null, p: 1 };
  return { safe: safe.length, lost: lost.length, share: superiority(safe, lost), p: permutationP(safe, lost, 10_000, new Rng(seed)) };
};
/** The line between slow and fast that was seen in experiment 091. */
const FAST = 0.025;
const count = (group: typeof valid) => ({ worlds: group.length, ...Object.fromEntries(ARMS.map((a) => [a, group.filter((r) => undone(r, a)).length])) });
const sorted = [...valid].sort((x, y) => x.speed - y.speed);
const summary = {
  valid: valid.length,
  main1: predicts('half', 1),
  main2: predicts('always', 2),
  secondary: {
    tenth: predicts('tenth', 3),
    slow: count(valid.filter((r) => r.speed < FAST)),
    fast: count(valid.filter((r) => r.speed >= FAST)),
    /** From the slowest fifth to the fastest. */
    fifths: Array.from({ length: 5 }, (_, i) => count(sorted.slice(Math.round(i * valid.length / 5), Math.round((i + 1) * valid.length / 5)))),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
