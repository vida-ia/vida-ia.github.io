/** Preregistered analysis: needs seeds 35001 to 35080 of runs/038; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Shares = { crumbs: number; feasts: number } | null;
interface Row { seed: number; againstCrumbs: Shares; againstFeasts: Shares; specialists: Shares }
const rows: Row[] = Array.from({ length: 80 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/038/${35_001 + i}.json`), 'utf8')));

const count = (shares: number[], middle: number) => {
  const decided = shares.filter((s) => s !== middle);
  const above = decided.filter((s) => s > middle).length;
  return { above, of: decided.length, p: binomialP(above, decided.length), median: median(shares) };
};
const pick = (rival: Exclude<keyof Row, 'seed'>, f: (s: NonNullable<Shares>) => number) =>
  rows.flatMap((r) => (r[rival] ? [f(r[rival])] : []));
const summary = {
  specialistsLocalAdvantage: count(pick('specialists', (s) => s.crumbs - s.feasts), 0),
  localsOfCrumbs: count(pick('againstCrumbs', (s) => s.crumbs), 0.5),
  localsOfFeasts: count(pick('againstFeasts', (s) => s.feasts), 0.5),
  visitorsAmongCrumbs: count(pick('againstFeasts', (s) => s.crumbs), 0.5),
  visitorsAmongFeasts: count(pick('againstCrumbs', (s) => s.feasts), 0.5),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
