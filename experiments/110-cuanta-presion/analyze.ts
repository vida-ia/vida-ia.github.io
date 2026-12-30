/** Preregistered analysis: needs seeds 110001 to 110300 of runs/110; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['weak', 'middle', 'strong'] as const;
type Arm = (typeof ARMS)[number];
interface Side { even: number; odd: number }
interface Contest { looks: { even: number; living: number; parasites: number }[]; killed: Side }
interface Row { seed: number; start: number; contests: Record<Arm, Contest>[] | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/110/${110_001 + i}.json`), 'utf8')));
const LOOKS = 3;
/** Share of the half that mixes now and then at the end of a contest; null if everybody died. */
const share = ({ looks }: Contest) => {
  const last = looks.at(-1);
  return looks.length < LOOKS || !last || last.living === 0 ? null : last.even / last.living;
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
  control: above(valid.map((r) => mean(r, 'strong')! - 0.5)),
  main1: above(valid.map((r) => mean(r, 'middle')! - mean(r, 'weak')!)),
  main2: above(valid.map((r) => mean(r, 'middle')! - 0.5)),
  secondary: {
    games: perArm((arm) => ({
      empty: games(arm).filter((g) => share(g) === null).length,
      onlyFirst: games(arm).filter((g) => share(g) === 1).length,
      onlySecond: games(arm).filter((g) => share(g) === 0).length,
    })),
    weak: above(valid.map((r) => mean(r, 'weak')! - 0.5)),
    strongOverMiddle: above(valid.map((r) => mean(r, 'strong')! - mean(r, 'middle')!)),
    killed: perArm((arm) => games(arm).reduce((sum, { killed }) => ({ even: sum.even + killed.even, odd: sum.odd + killed.odd }), { even: 0, odd: 0 })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
