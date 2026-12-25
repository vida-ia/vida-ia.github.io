/** Preregistered analysis: needs seeds 55001 to 55090 of runs/055; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Duels = (number | null)[] | null;
interface Each<T> { plain: T; breeders: T; living: T }
interface Row {
  seed: number; first: number; samePast: boolean; births: Each<number>; mixed: Each<number>; size: Each<number>;
  length: Each<number | null>; alone: Each<number[] | null>;
  duels: { versusLiving: Duels; versusPlain: Duels; control: Duels };
}
const from = Number(process.env.FROM ?? 55_001);
const count = Number(process.env.COUNT ?? 90);
const rows = Array.from({ length: count }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/055/${from + i}.json`), 'utf8')));
if (count === 90 && rows.some((r) => r.first !== 25_000)) throw new Error('some world comes from a quick check');
if (rows.some((r) => !r.samePast)) throw new Error('the futures do not share their past');
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** Mean share of the breeders in the four duels; if one side died out before them, it loses. */
const share = (duels: Duels, own: number, rival: number) => {
  if (own === 0 || rival === 0) return own === rival ? null : own ? 1 : 0;
  const known = (duels ?? []).filter((s) => s !== null);
  return known.length ? mean(known) : null;
};
const size = (counts: number[] | null) => (counts ? mean(counts.map((n) => Math.log(n + 1))) : 0);
const valid = rows.flatMap((r) => {
  if (r.size.plain === 0) return [];
  const versusLiving = share(r.duels.versusLiving, r.size.breeders, r.size.living);
  const versusPlain = share(r.duels.versusPlain, r.size.breeders, r.size.plain);
  const control = share(r.duels.control, 1, 1);
  if (versusLiving === null || versusPlain === null || control === null) return [];
  return [{
    versusLiving, versusPlain, control, births: r.births, size: r.size,
    colonising: size(r.alone.breeders) - size(r.alone.plain),
    mixedBreeders: r.mixed.breeders / r.births.breeders, mixedLiving: r.mixed.living / r.births.living,
  }];
});
/** In how many worlds a value is above its reference; ties are left out. */
const above = (values: number[], reference: number) => {
  const decided = values.filter((v) => v !== reference);
  const wins = decided.filter((v) => v > reference).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const extinct = (key: keyof Each<number>) => rows.filter((r) => r.size[key] === 0).length;
const summary = {
  valid: valid.length,
  extinct: { plain: extinct('plain'), breeders: extinct('breeders'), living: extinct('living') },
  control: { duel: above(valid.map((w) => w.control), 0.5), livingBreedLess: above(valid.map((w) => w.births.plain - w.births.living), 0) },
  breedersHaveMoreBirths: above(valid.map((w) => w.births.breeders - w.births.living), 0),
  breedersBeatPlain: above(valid.map((w) => w.versusPlain), 0.5),
  secondary: {
    breedersBeatLiving: above(valid.map((w) => w.versusLiving), 0.5),
    colonising: above(valid.map((w) => w.colonising), 0),
    birthsVersusPlain: { breeders: median(valid.map((w) => w.births.breeders / w.births.plain)), living: median(valid.map((w) => w.births.living / w.births.plain)) },
    sizeVersusPlain: { breeders: median(valid.map((w) => w.size.breeders / w.size.plain)), living: median(valid.map((w) => w.size.living / w.size.plain)) },
    mixed: { breeders: median(valid.map((w) => w.mixedBreeders)), living: median(valid.map((w) => w.mixedLiving)) },
  },
};
console.log(JSON.stringify(summary, null, 1));
if (count === 90) writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
