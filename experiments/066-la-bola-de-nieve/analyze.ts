/** Preregistered analysis: needs seeds 66001 to 66150 of runs/066; writes results.json next to this file. "pilot" as argument reads the pilots and writes nothing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Cross { fertile: number; alike: number }
interface Row { seed: number; looks: { ticks: number; between: Cross | null; within: Cross | null; living: number[] }[] }
const pilot = process.argv[2] === 'pilot';
const [first, count] = pilot ? [66_981, 12] : [66_001, 150];
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/066/${first + i}.json`), 'utf8')));
const valid = rows.filter((r) => r.looks.every((l) => l.between && l.within));
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: values.length ? median(values) : null, p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.15) : 1 };
};
/** Incompatibility: minus the logarithm of the fertile share, so that independent causes add up. No fertile hybrid counts as half of one. */
const clash = (r: Row, look: number) => -Math.log(Math.max(r.looks[look].between!.fertile, 1 / 2_000));
const apart = (r: Row, look: number) => 1 - r.looks[look].between!.alike;
const LAST = 4;
const HALF = 2;
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.looks[0].between!.fertile - r.looks[LAST].between!.fertile)),
  main1: above(valid.map((r) => r.looks[LAST].within!.fertile - r.looks[LAST].between!.fertile)),
  main2: above(valid.map((r) => clash(r, LAST) - 2 * clash(r, HALF) + clash(r, 0))),
  secondary: {
    looks: [0, 1, 2, 3, 4].map((k) => ({
      ticks: rows[0].looks[k].ticks,
      between: median(valid.map((r) => r.looks[k].between!.fertile)), within: median(valid.map((r) => r.looks[k].within!.fertile)),
      clash: median(valid.map((r) => clash(r, k))), meanClash: valid.reduce((s, r) => s + clash(r, k), 0) / valid.length,
      alike: median(valid.map((r) => r.looks[k].between!.alike)),
      living: median(valid.flatMap((r) => r.looks[k].living)),
      mostlySterile: valid.filter((r) => r.looks[k].between!.fertile < 0.5).length,
    })),
    /** Clash gained per difference gained, second half against first; only where differences grew in both. */
    perDifference: above(valid.flatMap((r) => {
      const [early, late] = [apart(r, HALF) - apart(r, 0), apart(r, LAST) - apart(r, HALF)];
      return early > 0 && late > 0 ? [(clash(r, LAST) - clash(r, HALF)) / late - (clash(r, HALF) - clash(r, 0)) / early] : [];
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (!pilot) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
