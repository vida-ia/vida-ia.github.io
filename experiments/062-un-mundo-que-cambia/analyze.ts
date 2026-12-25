/** Preregistered analysis: needs seeds 62001 to 62090 of runs/062; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Pair<T> { plain: T; mixed: T }
interface Report { births: Pair<number>; living: Pair<number>; sterile: Pair<number | null>; mixedWins: { crumbs: number | null; feasts: number | null } }
interface Row { seed: number; constant: Report; changing: Report; control: number | null }
const WORLDS = ['constant', 'changing'] as const;
const rows = Array.from({ length: 90 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/062/${62_001 + i}.json`), 'utf8')));
const valid = rows.filter((r) => r.control !== null && WORLDS.every((w) => r[w].mixedWins.crumbs !== null && r[w].mixedWins.feasts !== null));
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
/** Share of the mixed population, averaged over both kinds of food. */
const share = (r: Report) => (r.mixedWins.crumbs! + r.mixedWins.feasts!) / 2;
const describe = (w: (typeof WORLDS)[number]) => {
  const reports = valid.map((r) => r[w]);
  const both = (measure: (r: Report, f: keyof Pair<unknown>) => number) => ({ plain: median(reports.map((r) => measure(r, 'plain'))), mixed: median(reports.map((r) => measure(r, 'mixed'))) });
  return {
    extinct: { plain: rows.filter((r) => r[w].living.plain === 0).length, mixed: rows.filter((r) => r[w].living.mixed === 0).length },
    mixedWins: above(reports.map((r) => share(r) - 0.5)),
    inCrumbs: above(reports.map((r) => r.mixedWins.crumbs! - 0.5)),
    inFeasts: above(reports.map((r) => r.mixedWins.feasts! - 0.5)),
    birthRatio: median(reports.map((r) => r.births.mixed / r.births.plain)),
    sterile: both((r, f) => r.sterile[f]!), living: both((r, f) => r.living[f]),
  };
};
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.control! - 0.5)),
  main1: above(valid.map((r) => share(r.changing) - 0.5)),
  main2: above(valid.map((r) => share(r.changing) - share(r.constant))),
  secondary: { constant: describe('constant'), changing: describe('changing') },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
