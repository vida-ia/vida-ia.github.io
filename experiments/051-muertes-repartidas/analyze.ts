/** Preregistered analysis: needs seeds 50001 to 50090 of runs/050 and runs/051; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Shares = (number | null)[];
interface Earlier { births: { struck: number }; alone: { first: number[]; calm: number[]; struck: number[] } | null }
interface Row {
  seed: number; last: number; births: number; alone: number[] | null;
  duels: { againstCalm: Shares; againstBand: Shares; againstFirst: Shares } | null;
}
const read = (experiment: string, seed: number) => JSON.parse(readFileSync(path(`../../runs/${experiment}/${seed}.json`), 'utf8'));
const seeds = Array.from({ length: 90 }, (_, i) => 50_001 + i);
const rows = seeds.map((seed): Row => read('051', seed));
if (rows.some((r) => r.last !== 400_000)) throw new Error('some world comes from a quick check');
const earlier = seeds.map((seed): Earlier => read('050', seed));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const share = (duels: Shares) => {
  const known = duels.filter((s) => s !== null);
  return known.length ? mean(known) : null;
};
const size = (counts: number[]) => mean(counts.map((n) => Math.log(n + 1)));
const valid = rows.flatMap(({ births, alone, duels }, i) => {
  const before = earlier[i];
  if (!alone || !duels || !before.alone) return [];
  const [calmFull, bandFull, firstFull] = [share(duels.againstCalm), share(duels.againstBand), share(duels.againstFirst)];
  if (calmFull === null || bandFull === null || firstFull === null) return [];
  return [{
    births: births / before.births.struck, scattered: size(alone), first: size(before.alone.first), calm: size(before.alone.calm),
    band: size(before.alone.struck), calmFull, bandFull, firstFull,
  }];
});
/** In how many worlds a value is above its reference; ties are left out. */
const above = (values: number[], reference: number) => {
  const decided = values.filter((v) => v !== reference);
  const wins = decided.filter((v) => v > reference).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const summary = {
  valid: valid.length,
  birthsAgainstBand: median(valid.map((w) => w.births)),
  scatteredColonisesBetterThanCalm: above(valid.map((w) => w.scattered - w.calm), 0),
  bandColonisesBetterThanScattered: above(valid.map((w) => w.band - w.scattered), 0),
  secondary: {
    colonisesBetterThanFirst: above(valid.map((w) => w.scattered - w.first), 0),
    halved: valid.filter((w) => w.scattered - w.first < -Math.LN2).length,
    fullWorld: { againstCalm: above(valid.map((w) => w.calmFull), 0.5), againstBand: above(valid.map((w) => w.bandFull), 0.5), againstFirst: above(valid.map((w) => w.firstFull), 0.5) },
    living: Math.exp(median(valid.map((w) => w.scattered))) - 1,
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
