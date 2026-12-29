/** Preregistered analysis: needs seeds 81001 to 81100 of runs/081; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Cross { fertile: number; alike: number }
interface Look { between: Cross | null; within: (Cross | null)[]; living: number[]; strangers: (Cross | null)[] | null }
const ARMS = ['alone', 'mixing'] as const;
type Name = (typeof ARMS)[number];
interface Row { seed: number; start: Omit<Look, 'strangers'>; arms: Record<Name, Look[]> }
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [81_981, 12] : [81_001, 100];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/081/${first + i}.json`), 'utf8')));
/** Every cross could be measured: there were fertile parents in all the groups. */
const valid = rows.filter((r) => r.start.between && ARMS.every((a) => r.arms[a].every((l) => l.between && l.within.every(Boolean)) && r.arms[a].at(-1)!.strangers!.every(Boolean)));
/** In how many worlds a value is above zero; ties are left out. The margin matches the least effect, 70 in 100. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const mean = (crosses: (Cross | null)[], key: keyof Cross) => crosses.reduce((sum, c) => sum + c![key], 0) / crosses.length;
const sisters = (r: Row, a: Name, k = -1) => r.arms[a].at(k)!.between!.fertile;
const strange = (r: Row, a: Name, key: keyof Cross = 'fertile') => mean(r.arms[a].at(-1)!.strangers!, key);
const summary = {
  valid: valid.length,
  /** Children of the two sisters able to breed, at the end. */
  main1: above(valid.map((r) => sisters(r, 'mixing') - sisters(r, 'alone'))),
  /** Children with the strangers able to breed, at the end. */
  main2: above(valid.map((r) => strange(r, 'mixing') - strange(r, 'alone'))),
  secondary: {
    mixingVersusStart: above(valid.map((r) => sisters(r, 'mixing') - r.start.between!.fertile)),
    aloneVersusStart: above(valid.map((r) => sisters(r, 'alone') - r.start.between!.fertile)),
    start: median(valid.map((r) => r.start.between!.fertile)),
    ...Object.fromEntries(ARMS.map((a) => [a, {
      sisters: valid[0].arms[a].map((_, k) => median(valid.map((r) => sisters(r, a, k)))),
      own: valid[0].arms[a].map((_, k) => median(valid.map((r) => mean(r.arms[a][k].within, 'fertile')))),
      alike: valid[0].arms[a].map((_, k) => median(valid.map((r) => r.arms[a][k].between!.alike))),
      strangers: median(valid.map((r) => strange(r, a))),
      strangersAlike: median(valid.map((r) => strange(r, a, 'alike'))),
      living: median(valid.map((r) => r.arms[a].at(-1)!.living[0])),
      /** Of the worlds where the sisters share at most one instruction in 20, how many, and their fertility. */
      apart: (() => { const far = valid.filter((r) => r.arms[a].at(-1)!.between!.alike <= 0.05); return { worlds: far.length, fertile: far.length ? median(far.map((r) => sisters(r, a))) : null }; })(),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
