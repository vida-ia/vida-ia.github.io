/** Preregistered analysis: needs seeds 50001 to 50090 of runs/050; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Shares = (number | null)[];
interface Row {
  seed: number; first: number;
  alone: { first: number[]; calm: number[]; struck: number[] } | null;
  duels: { calmAgainstStruck: Shares; calmAgainstFirst: Shares; struckAgainstFirst: Shares } | null;
}
const rows: Row[] = Array.from({ length: 90 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/050/${50_001 + i}.json`), 'utf8')));
if (rows.some((r) => r.first !== 25_000)) throw new Error('some world comes from a quick check');
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const share = (duels: Shares) => {
  const known = duels.filter((s) => s !== null);
  return known.length ? mean(known) : null;
};
const size = (counts: number[]) => mean(counts.map((n) => Math.log(n + 1)));
const valid = rows.flatMap(({ alone, duels }) => {
  if (!alone || !duels) return [];
  const [versus, calmFull, struckFull] = [share(duels.calmAgainstStruck), share(duels.calmAgainstFirst), share(duels.struckAgainstFirst)];
  if (versus === null || calmFull === null || struckFull === null) return [];
  return [{ first: size(alone.first), calm: size(alone.calm), struck: size(alone.struck), versus, calmFull, struckFull }];
});
/** In how many worlds a value is above its reference; ties are left out. */
const above = (values: number[], reference: number) => {
  const decided = values.filter((v) => v !== reference);
  const wins = decided.filter((v) => v > reference).length;
  return { worlds: decided.length, wins, median: median(values), p: decided.length ? binomialP(wins, decided.length) : 1 };
};
const living = (pick: (w: (typeof valid)[number]) => number) => Math.exp(median(valid.map(pick))) - 1;
const halved = (pick: (w: (typeof valid)[number]) => number) => valid.filter((w) => pick(w) - w.first < -Math.LN2).length;
const summary = {
  valid: valid.length,
  struckColonisesBetter: above(valid.map((w) => w.struck - w.calm), 0),
  calmWinsFullWorld: above(valid.map((w) => w.versus), 0.5),
  sinceFirst: {
    colonising: { calm: above(valid.map((w) => w.calm - w.first), 0), struck: above(valid.map((w) => w.struck - w.first), 0) },
    competing: { calm: above(valid.map((w) => w.calmFull), 0.5), struck: above(valid.map((w) => w.struckFull), 0.5) },
    halved: { calm: halved((w) => w.calm), struck: halved((w) => w.struck) },
  },
  living: { first: living((w) => w.first), calm: living((w) => w.calm), struck: living((w) => w.struck) },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
