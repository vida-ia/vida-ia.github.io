/** Preregistered analysis: needs seeds 49001 to 49060 of runs/049; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Row { seed: number; ages: number[]; alone: number[][] | null; full: (number | null)[] | null; few: (number | null)[] | null }
const rows: Row[] = Array.from({ length: 60 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/049/${49_001 + i}.json`), 'utf8')));
if (rows.some((r) => r.ages[0] !== 25_000)) throw new Error('some world comes from a quick check');
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const share = (duels: (number | null)[]) => {
  const known = duels.filter((s) => s !== null);
  return known.length ? mean(known) : null;
};
const size = (counts: number[]) => mean(counts.map((n) => Math.log(n + 1)));
const valid = rows.flatMap(({ alone, full, few }) => {
  const [inFull, inFew] = [full && share(full), few && share(few)];
  if (!alone || inFull === null || inFew === null) return [];
  const change = (from: number, to: number) => size(alone[4].slice(from, to)) - size(alone[0].slice(from, to));
  return [{ sizes: alone.map(size), change: change(0, 8), halves: [change(0, 4), change(4, 8)], full: inFull, few: inFew }];
});
const against = (wins: number, worlds: number) => ({ worlds, wins, p: worlds ? binomialP(wins, worlds) : 1 });
const onlyCompeting = valid.filter((w) => w.full > 0.5 && w.change <= 0).length;
const onlyColonising = valid.filter((w) => w.full <= 0.5 && w.change > 0).length;
const decided = valid.filter((w) => w.change !== 0 && w.few !== 0.5);
const steps = valid.map((w) => w.sizes.slice(1).map((s, i) => Math.sign(s - w.sizes[i])));
const summary = {
  valid: valid.length,
  stable: valid.filter((w) => w.halves[0] * w.halves[1] > 0).length / valid.length,
  competingOverColonising: against(onlyCompeting, onlyCompeting + onlyColonising),
  aloneExplainsFew: against(decided.filter((w) => (w.change > 0) === (w.few > 0.5)).length, decided.length),
  colonisingImproves: against(valid.filter((w) => w.change > 0).length, valid.filter((w) => w.change !== 0).length),
  competingImproves: against(valid.filter((w) => w.full > 0.5).length, valid.filter((w) => w.full !== 0.5).length),
  ratio: { median: Math.exp(median(valid.map((w) => w.change))), all: valid.map((w) => Math.exp(w.change)).sort((a, b) => a - b) },
  living: [0, 1, 2, 3, 4].map((i) => Math.exp(median(valid.map((w) => w.sizes[i]))) - 1),
  stepsUp: [0, 1, 2, 3].map((i) => steps.filter((s) => s[i] > 0).length),
  turns: [0, 1, 2, 3].map((n) => steps.filter((s) => s.slice(1).filter((d, i) => d !== s[i]).length === n).length),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
