/** Preregistered analysis: needs seeds 53001 to 53090 of runs/053; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Duels = (number | null)[] | null;
interface Row {
  seed: number; first: number; samePast: boolean; births: { plain: number; mixing: number }; mixed: number;
  length: { first: number | null; plain: number | null; mixing: number | null };
  alone: { plain: number[] | null; mixing: number[] | null };
  duels: { last: Duels; half: Duels; control: Duels };
}
const from = Number(process.env.FROM ?? 53_001);
const count = Number(process.env.COUNT ?? 90);
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/053/${from + i}.json`), 'utf8')));
if (count === 90 && rows.some((r) => r.first !== 25_000)) throw new Error('some world comes from a quick check');
if (rows.some((r) => !r.samePast)) throw new Error('two futures do not share their past');
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const share = (duels: Duels) => {
  const known = (duels ?? []).filter((s) => s !== null);
  return known.length ? mean(known) : null;
};
const size = (counts: number[]) => mean(counts.map((n) => Math.log(n + 1)));
const valid = rows.flatMap(({ births, mixed, length, alone, duels }) => {
  const [last, half, control] = [share(duels.last), share(duels.half), share(duels.control)];
  if (!alone.plain || !alone.mixing || last === null || half === null || control === null) return [];
  return [{
    last, half, control, colonising: size(alone.mixing) - size(alone.plain), longer: length.mixing! - length.plain!,
    ratio: births.mixing / births.plain, mixedShare: mixed / births.mixing,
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
  control: above(valid.map((w) => w.control), 0.5),
  mixingWins: above(valid.map((w) => w.last), 0.5),
  secondary: {
    half: above(valid.map((w) => w.half), 0.5), colonising: above(valid.map((w) => w.colonising), 0), longer: above(valid.map((w) => w.longer), 0),
    birthsRatio: median(valid.map((w) => w.ratio)), mixedShare: median(valid.map((w) => w.mixedShare)),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (count === 90) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
