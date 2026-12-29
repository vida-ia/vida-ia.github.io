/** Preregistered analysis: needs seeds 93001 to 93240 of runs/093; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, permutationP, superiority } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['anyone', 'nearest'] as const;
type Arm = (typeof ARMS)[number];
interface Group { living: number; copies: number | null; sterile: number | null; old: number | null; met: { births: number; same: number } }
interface Row { seed: number; old: number; improved: boolean; groups: Record<'plain' | Arm, Group> | null; duels: Record<Arm, number | null> | null }
const rows = Array.from({ length: 240 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/093/${93_001 + i}.json`), 'utf8')));
/** With one parent, what is left beats the old population and at least half of it are exact copies of the improved program. */
const valid = rows.flatMap(({ groups, duels }) => (
  groups && duels && (groups.plain.old ?? 0) >= 0.9 && (groups.plain.copies ?? 0) >= 0.5 && ARMS.every((a) => duels[a] !== null)
    ? [{ groups, duels: duels as Record<Arm, number> }] : []));
type Valid = (typeof valid)[number];
const undone = (r: Valid, a: Arm) => r.duels[a] <= 0.25;
/** Share of the first mixed births of exact copies whose partner is another exact copy. */
const company = (r: Valid, a: Arm) => (r.groups[a].met.births ? r.groups[a].met.same / r.groups[a].met.births : 0);
const saved = valid.filter((r) => undone(r, 'anyone') && !undone(r, 'nearest'));
const lost = valid.filter((r) => undone(r, 'nearest') && !undone(r, 'anyone'));
const both = valid.filter((r) => undone(r, 'anyone') && undone(r, 'nearest'));
const [withSaved, withBoth] = [saved, both].map((group) => group.map((r) => company(r, 'nearest')));
const summary = {
  valid: valid.length,
  main1: { wins: saved.length, losses: lost.length, p: saved.length + lost.length ? binomialP(saved.length, saved.length + lost.length) : 1 },
  main2: saved.length && both.length
    ? { saved: saved.length, both: both.length, share: superiority(withSaved, withBoth), p: permutationP(withSaved, withBoth, 10_000, new Rng(1)) }
    : { saved: saved.length, both: both.length, share: null, p: 1 },
  secondary: {
    company: { saved: saved.length ? median(withSaved) : null, both: both.length ? median(withBoth) : null },
    ...Object.fromEntries(ARMS.map((a) => [a, {
      undone: valid.filter((r) => undone(r, a)).length,
      gained: valid.filter((r) => r.duels[a] >= 0.75).length,
      equal: valid.filter((r) => r.duels[a] === 0.5).length,
      company: median(valid.map((r) => company(r, a))),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
