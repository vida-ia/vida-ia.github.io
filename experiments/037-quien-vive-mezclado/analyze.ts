/** Preregistered analysis: needs 35001 to 35040 of runs/037; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Shares = { crumbs: number; feasts: number } | null;
interface Row { n: number; mixed: number; apart: number; againstCrumbs: Shares; againstFeasts: Shares; largeAgainstCrumbs: Shares }
const rows: Row[] = Array.from({ length: 40 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/037/${35_001 + i}.json`), 'utf8')));

const versus = (rival: 'againstCrumbs' | 'againstFeasts' | 'largeAgainstCrumbs', place: 'crumbs' | 'feasts') => {
  const shares = rows.flatMap((r) => (r[rival] ? [r[rival][place]] : []));
  const decided = shares.filter((s) => s !== 0.5);
  const wins = decided.filter((s) => s > 0.5).length;
  return { wins, of: decided.length, p: binomialP(wins, decided.length), medianShare: median(shares) };
};
const summary = {
  localsOfCrumbs: versus('againstCrumbs', 'crumbs'), localsOfFeasts: versus('againstFeasts', 'feasts'),
  visitorsAmongCrumbs: versus('againstFeasts', 'crumbs'), visitorsAmongFeasts: versus('againstCrumbs', 'feasts'),
  largeWorld: versus('largeAgainstCrumbs', 'crumbs'),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
