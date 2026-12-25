/** Preregistered analysis: needs seeds 54001 to 54120 of runs/054; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Duels = (number | null)[] | null;
interface Each<T> { plain: T; near: T; far: T }
interface Row {
  seed: number; first: number; samePast: boolean; births: Each<number>; mixed: Each<number>; living: Each<number>;
  length: Each<number | null>; alone: Each<number[] | null>;
  duels: { near: Duels; far: Duels; farFirst: Duels; control: Duels };
}
const from = Number(process.env.FROM ?? 54_001);
const count = Number(process.env.COUNT ?? 120);
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/054/${from + i}.json`), 'utf8')));
if (count === 120 && rows.some((r) => r.first !== 25_000)) throw new Error('some world comes from a quick check');
if (rows.some((r) => !r.samePast)) throw new Error('the futures do not share their past');
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** Mean of the four duels; a population that died out before them loses. */
const share = (duels: Duels, living: number) => {
  if (living === 0) return 0;
  const known = (duels ?? []).filter((s) => s !== null);
  return known.length ? mean(known) : null;
};
/** An extinct population colonises nothing. */
const size = (counts: number[] | null) => (counts ? mean(counts.map((n) => Math.log(n + 1))) : 0);
const valid = rows.flatMap(({ births, mixed, living, length, alone, duels }) => {
  if (living.plain === 0) return [];
  const [near, far, farFirst, control] = [share(duels.near, living.near), share(duels.far, living.far), share(duels.farFirst, living.far), share(duels.control, 1)];
  if (near === null || far === null || farFirst === null || control === null) return [];
  return [{
    near, far, farFirst, control,
    aloneNear: size(alone.near) - size(alone.plain), aloneFar: size(alone.far) - size(alone.plain),
    longerFar: living.far ? length.far! - length.plain! : 0,
    birthsNear: births.near / births.plain, birthsFar: births.far / births.plain, livingFar: living.far / living.plain,
    mixedNear: mixed.near / births.near, mixedFar: mixed.far / births.far,
  }];
});
/** In how many worlds a value is above its reference; ties are left out. */
const above = (values: number[], reference: number) => {
  const decided = values.filter((v) => v !== reference);
  const wins = decided.filter((v) => v > reference).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const middle = (key: 'birthsNear' | 'birthsFar' | 'livingFar' | 'mixedNear' | 'mixedFar') => median(valid.map((w) => w[key]));
const summary = {
  valid: valid.length,
  extinct: { plain: rows.filter((r) => !r.living.plain).length, near: rows.filter((r) => !r.living.near).length, far: rows.filter((r) => !r.living.far).length },
  control: above(valid.map((w) => w.control), 0.5),
  nearWins: above(valid.map((w) => w.near), 0.5),
  farWins: above(valid.map((w) => w.far), 0.5),
  secondary: {
    farBeatsPast: above(valid.map((w) => w.farFirst), 0.5),
    colonising: { near: above(valid.map((w) => w.aloneNear), 0), far: above(valid.map((w) => w.aloneFar), 0) },
    longerFar: above(valid.map((w) => w.longerFar), 0),
    birthsNear: middle('birthsNear'), birthsFar: middle('birthsFar'), livingFar: middle('livingFar'), mixedNear: middle('mixedNear'), mixedFar: middle('mixedFar'),
  },
};
console.log(JSON.stringify(summary, null, 1));
if (count === 120) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
