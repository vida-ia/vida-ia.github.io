/** Preregistered analysis: needs seeds 105001 to 105300 of runs/105; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['piece', 'whole', 'outside', 'both'] as const;
type Arm = (typeof ARMS)[number];
interface Side { mixers: number; plain: number }
interface Contest { looks: { mixers: number; living: number; parasites: number }[]; killed: Side }
interface Row { seed: number; start: number; contests: Record<Arm, Contest>[] | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/105/${105_001 + i}.json`), 'utf8')));
const LOOKS = 3;
/** Share of those that mix at the end of a contest; null if everybody died. */
const share = ({ looks }: Contest) => {
  const last = looks.at(-1);
  return looks.length < LOOKS || !last || last.living === 0 ? null : last.mixers / last.living;
};
/** Mean over the contests that did not end empty; null if all did. */
const mean = (r: Row, arm: Arm) => {
  const shares = (r.contests ?? []).map((c) => share(c[arm])).filter((v): v is number => v !== null);
  return shares.length ? shares.reduce((a, b) => a + b) / shares.length : null;
};
const valid = rows.filter((r) => ARMS.every((arm) => mean(r, arm) !== null));
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length), equivalence: equivalenceP(wins, decided.length, 0.15) };
};
const perArm = <T>(measure: (arm: Arm) => T) => Object.fromEntries(ARMS.map((arm) => [arm, measure(arm)]));
const games = (arm: Arm) => rows.flatMap((r) => (r.contests ?? []).map((c) => c[arm]));
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => mean(r, 'both')! - 0.5)),
  main1: above(valid.map((r) => mean(r, 'outside')! - mean(r, 'piece')!)),
  main2: above(valid.map((r) => mean(r, 'outside')! - 0.5)),
  secondary: {
    mixersWin: perArm((arm) => above(valid.map((r) => mean(r, arm)! - 0.5))),
    games: perArm((arm) => ({
      empty: games(arm).filter((g) => share(g) === null).length,
      onlyMixers: games(arm).filter((g) => share(g) === 1).length,
      onlyPlain: games(arm).filter((g) => share(g) === 0).length,
    })),
    outsideOverWhole: above(valid.map((r) => mean(r, 'outside')! - mean(r, 'whole')!)),
    wholeOverPiece: above(valid.map((r) => mean(r, 'whole')! - mean(r, 'piece')!)),
    bothOverOutside: above(valid.map((r) => mean(r, 'both')! - mean(r, 'outside')!)),
    bothOverWhole: above(valid.map((r) => mean(r, 'both')! - mean(r, 'whole')!)),
    killed: perArm((arm) => games(arm).reduce((sum, { killed }) => ({ mixers: sum.mixers + killed.mixers, plain: sum.plain + killed.plain }), { mixers: 0, plain: 0 })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
