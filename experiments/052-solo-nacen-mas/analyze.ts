/** Preregistered analysis: needs seeds 52001 to 52090 of runs/052; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Row {
  seed: number; first: number; births: number; birthsAtLast: number | null; equalAt: number | null;
  alone: { calm: number[] | null; sameTime: number[] | null; sameBirths: number[] | null };
  duels: { sameTime: (number | null)[] | null; sameBirths: (number | null)[] | null };
}
const rows = Array.from({ length: 90 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/052/${52_001 + i}.json`), 'utf8')));
if (rows.some((r) => r.first !== 25_000)) throw new Error('some world comes from a quick check');
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const share = (duels: (number | null)[] | null) => {
  const known = (duels ?? []).filter((s) => s !== null);
  return known.length ? mean(known) : null;
};
const size = (counts: number[]) => mean(counts.map((n) => Math.log(n + 1)));
const valid = rows.flatMap(({ births, birthsAtLast, equalAt, alone, duels }) => {
  const [time, equal] = [share(duels.sameTime), share(duels.sameBirths)];
  if (!alone.calm || !alone.sameTime || !alone.sameBirths || time === null || equal === null || equalAt === null || birthsAtLast === null) return [];
  return [{ time, equal, equalAt, ratio: birthsAtLast / births, calm: size(alone.calm), aloneTime: size(alone.sameTime), aloneEqual: size(alone.sameBirths) }];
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
  neverEqual: rows.filter((r) => r.equalAt === null).length,
  deathsWinAtSameTime: above(valid.map((w) => w.time), 0.5),
  deathsWinAtSameBirths: above(valid.map((w) => w.equal), 0.5),
  secondary: {
    colonising: { sameTime: above(valid.map((w) => w.aloneTime - w.calm), 0), sameBirths: above(valid.map((w) => w.aloneEqual - w.calm), 0) },
    birthsRatio: median(valid.map((w) => w.ratio)), equalAt: median(valid.map((w) => w.equalAt)), equalLate: valid.filter((w) => w.equalAt > 400_000).length,
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
