/** Preregistered analysis: needs seeds 108001 to 108300 of runs/108; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['mix', 'marked', 'healthy'] as const;
type Arm = (typeof ARMS)[number];
interface Side { mixers: number; plain: number }
interface Contest { looks: { mixers: number; living: number; parasites: number }[]; killed: Side }
interface Row { seed: number; start: number; contests: Record<Arm, Contest>[] | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/108/${108_001 + i}.json`), 'utf8')));
const LOOKS = 3;
/** Share of those with the habit, or only its mark, at the end of a contest; null if everybody died. */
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
/** In how many of the contests of a world those with the habit, or its mark, end as most of the living. */
const most = (r: Row, arm: Arm) => r.contests!.filter((c) => (share(c[arm]) ?? 0) > 0.5).length;
const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const summary = {
  valid: valid.length,
  /** The known cost of mixing without parasites must show: the habit ends as most less often than a mark that does nothing. */
  control: above(valid.map((r) => most(r, 'marked') - most(r, 'healthy'))),
  main1: above(valid.map((r) => most(r, 'mix') - most(r, 'healthy'))),
  main2: above(valid.map((r) => most(r, 'marked') - most(r, 'mix'))),
  secondary: {
    games: perArm((arm) => {
      const ends = games(arm).map(share);
      const left = ends.filter((v): v is number => v !== null);
      return { games: left.length, empty: ends.length - left.length, gone: left.filter((v) => v === 0).length, most: left.filter((v) => v > 0.5).length, all: left.filter((v) => v === 1).length, share: average(left) };
    }),
    worldsWithMost: perArm((arm) => valid.filter((r) => most(r, arm) > 0).length),
    shareOverMarked: above(valid.map((r) => mean(r, 'mix')! - mean(r, 'marked')!)),
    looks: perArm((arm) => [0, 1, 2].map((i) => average(games(arm).map(({ looks }) => looks[i]).filter((l) => l && l.living > 0).map((l) => l.mixers / l.living)))),
    killed: perArm((arm) => games(arm).reduce((sum, { killed }) => ({ mixers: sum.mixers + killed.mixers, plain: sum.plain + killed.plain }), { mixers: 0, plain: 0 })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
