/** Preregistered analysis: needs seeds 101001 to 101300 of runs/101; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** How many times the usual mutation those that do not mix have. */
const TIMES = ['0.5', '1', '2'] as const;
type Times = (typeof TIMES)[number];
interface Side { mixers: number; plain: number }
interface Contest { looks: { mixers: number; living: number; commonest: Side; kinds: Side }[]; sick: Side }
interface Row { seed: number; start: number; contests: Record<Times, Contest>[] | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/101/${101_001 + i}.json`), 'utf8')));
const LOOKS = 3;
/** Share of those that mix at the end of a contest; null if everybody died. */
const share = ({ looks }: Contest) => {
  const last = looks.at(-1);
  return looks.length < LOOKS || !last || last.living === 0 ? null : last.mixers / last.living;
};
/** Mean over the contests that did not end empty; null if all did. */
const mean = (r: Row, times: Times) => {
  const shares = (r.contests ?? []).map((c) => share(c[times])).filter((v): v is number => v !== null);
  return shares.length ? shares.reduce((a, b) => a + b) / shares.length : null;
};
const valid = rows.filter((r) => TIMES.every((times) => mean(r, times) !== null));
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const perTimes = <T>(measure: (times: Times) => T) => Object.fromEntries(TIMES.map((times) => [`x${times}`, measure(times)]));
const games = (times: Times) => rows.flatMap((r) => (r.contests ?? []).map((c) => c[times]));
/** Different programs for every living one among those that do not mix, at the first look, where at least 50 are left. */
const variety = (times: Times) => {
  const shares = games(times).map(({ looks }) => looks[0]).filter((l) => l && l.living - l.mixers >= 50).map((l) => l.kinds.plain / (l.living - l.mixers));
  return { contests: shares.length, median: shares.length ? median(shares) : null };
};
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => mean(r, '1')! - 0.5)),
  /** Those that do not mix leave more with twice the mutation than with the usual one. */
  main1: above(valid.map((r) => mean(r, '1')! - mean(r, '2')!)),
  main2: above(valid.map((r) => mean(r, '0.5')! - 0.5)),
  secondary: {
    mixersWin: perTimes((times) => above(valid.map((r) => mean(r, times)! - 0.5))),
    halfBetterThanUsual: above(valid.map((r) => mean(r, '1')! - mean(r, '0.5')!)),
    empty: perTimes((times) => games(times).filter((g) => share(g) === null).length),
    variety: perTimes(variety),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
