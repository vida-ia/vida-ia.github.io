/** Preregistered analysis: needs seeds 55001 to 55090 of runs/056; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Moment { living: number; sterile: number; births: number }
type Rule = 'none' | 'breeders' | 'anyone';
type Row = { seed: number; at: number[] } & Record<Rule, Moment[]>;
const rows = Array.from({ length: 90 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/056/${55_001 + i}.json`), 'utf8')));
const RULES: Rule[] = ['none', 'breeders', 'anyone'];
const valid = rows.filter((r) => RULES.every((rule) => r[rule].every((m) => m.living > 0)));
const share = (m: Moment) => m.sterile / m.living;
const change = (r: Row, rule: Rule) => share(r[rule].at(-1)!) - share(r[rule][0]);
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const each = <T>(measure: (rule: Rule) => T) => Object.fromEntries(RULES.map((rule) => [rule, measure(rule)]));
const summary = {
  valid: valid.length,
  extinct: each((rule) => rows.filter((r) => r[rule].at(-1)!.living === 0).length),
  control: above(valid.map((r) => -change(r, 'none'))),
  spreadsWithAnyone: above(valid.map((r) => change(r, 'anyone'))),
  moreThanWithBreeders: above(valid.map((r) => change(r, 'anyone') - change(r, 'breeders'))),
  secondary: {
    spreadsWithBreeders: above(valid.map((r) => change(r, 'breeders'))),
    sterileShare: each((rule) => rows[0].at.map((_, i) => median(valid.map((r) => share(r[rule][i]))))),
    births: each((rule) => median(valid.map((r) => r[rule].at(-1)!.births))),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
