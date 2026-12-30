/** Preregistered analysis: needs seeds 100001 to 100300 of runs/100; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['healthy', 'blind', 'aimed'] as const;
type Arm = (typeof ARMS)[number];
interface Side { mixers: number; plain: number }
interface Contest { looks: { mixers: number; living: number; commonest: Side }[]; sick: Side }
interface Row { seed: number; start: number; contests: Record<Arm, Contest>[] | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/100/${100_001 + i}.json`), 'utf8')));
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
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const perArm = <T>(measure: (arm: Arm) => T) => Object.fromEntries(ARMS.map((arm) => [arm, measure(arm)]));
const games = (arm: Arm) => rows.flatMap((r) => (r.contests ?? []).map((c) => c[arm]));
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => 0.5 - mean(r, 'healthy')!)),
  main1: above(valid.map((r) => mean(r, 'aimed')! - 0.5)),
  main2: above(valid.map((r) => mean(r, 'aimed')! - mean(r, 'blind')!)),
  secondary: {
    mixersWin: perArm((arm) => above(valid.map((r) => mean(r, arm)! - 0.5))),
    games: perArm((arm) => ({
      empty: games(arm).filter((g) => share(g) === null).length,
      onlyMixers: games(arm).filter((g) => share(g) === 1).length,
      onlyPlain: games(arm).filter((g) => share(g) === 0).length,
    })),
    killed: perArm((arm) => games(arm).reduce((sum, { sick }) => ({ mixers: sum.mixers + sick.mixers, plain: sum.plain + sick.plain }), { mixers: 0, plain: 0 })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
