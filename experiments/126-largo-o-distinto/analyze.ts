/** Preregistered analysis: needs seeds 126001 to 126300 of runs/126; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Programs that play with one more filler of their own against the same without it. */
const PROGRAMS = ['short', 'sameLong', 'ownLong', 'grown', 'copies'] as const;
type Name = (typeof PROGRAMS)[number];
interface Contest { share: number; killed: number }
interface Measures { living: number; length: number; reach: number; kinds: number; alike: number }
type Row = { seed: number; before: Measures | null; after: Measures | null } & Record<Name, Contest | null>;
type Whole = { before: Measures; after: Measures } & Record<Name, Contest>;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/126/${126_001 + i}.json`), 'utf8')));
/** Worlds where no contest ends empty. */
const valid = rows.filter((r): r is Row & Whole => PROGRAMS.every((p) => r[p] !== null));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Worlds where the half with one more filler ends as more than half. */
const pays = (p: Name) => above(valid.map((r) => r[p].share - 0.5));
/** Worlds where one more filler does better in the first programs than in the second. */
const paysMore = (a: Name, b: Name) => above(valid.map((r) => r[a].share - r[b].share));
const measures = ['living', 'length', 'reach', 'kinds', 'alike'] as const;
const summary = {
  valid: valid.length,
  control: pays('short'),
  main1: paysMore('sameLong', 'ownLong'),
  main2: paysMore('short', 'sameLong'),
  main3: pays('copies'),
  secondary: {
    copiesGrown: paysMore('copies', 'grown'),
    programs: Object.fromEntries(PROGRAMS.map((p) => [p, {
      ...pays(p), share: median(valid.map((r) => r[p].share)), killed: median(valid.map((r) => r[p].killed)), empty: rows.filter((r) => r[p] === null).length,
    }])),
    measures: Object.fromEntries(measures.map((m) => [m, { before: median(valid.map((r) => r.before[m])), after: median(valid.map((r) => r.after[m])) }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
