/** Preregistered analysis: needs seeds 140001 to 140300 of runs/140; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half that mixes and of the other. */
type Look = [mixers: number, alone: number];
const RATES = ['always', 'tenth'] as const;
type Rate = (typeof RATES)[number];
type Side = { alike: number; lengths: number[] } & Record<Rate, Look[][]>;
interface Row { seed: number; paid: Side | null; free: Side | null }
/** Ticks of the looks, as in run.ts; the tests use the third. */
const LOOKS = [250, 500, 1_000, 3_000];
const MAIN = 2;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/140/${140_001 + i}.json`), 'utf8')));
/** Share of the living in the half that mixes, averaged over the games with someone alive; null if there are none. */
const share = (side: Side, rate: Rate = 'always', look = MAIN) => {
  const some = side[rate].map((g) => g[look]).filter(([mixers, alone]) => mixers + alone > 0);
  return some.length === 0 ? null : some.reduce((sum, [mixers, alone]) => sum + mixers / (mixers + alone), 0) / some.length;
};
const valid = rows.flatMap(({ paid, free }) => (paid && free && share(paid) !== null && share(free) !== null ? [{ paid, free }] : []));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const of = (side: Side, rate: Rate = 'always', look = MAIN) => share(side, rate, look) ?? 0.5;
const better = (worlds: typeof valid) => above(worlds.map(({ paid, free }) => of(free) - of(paid)));
const length = (side: Side) => median(side.lengths);
const summary = {
  valid: valid.length,
  /** With short programs, breeding alone beats always mixing. */
  control: above(valid.map(({ paid }) => 0.5 - of(paid))),
  /** Always mixing does better with programs that grew for free. */
  main1: better(valid),
  /** Even so, breeding alone still beats it. */
  main2: above(valid.map(({ free }) => 0.5 - of(free))),
  secondary: {
    length: { paid: median(valid.map((w) => length(w.paid))), free: median(valid.map((w) => length(w.free))), longer: valid.filter((w) => length(w.free) > length(w.paid)).length },
    alike: { paid: median(valid.map((w) => w.paid.alike)), free: median(valid.map((w) => w.free.alike)) },
    /** Only the worlds whose long programs are less alike than the short ones. */
    lessAlike: better(valid.filter((w) => w.free.alike < w.paid.alike)),
    /** Whether mixing does better the longer the programs, among those that grew for free. */
    byLength: spearman(valid.map((w) => length(w.free)), valid.map((w) => of(w.free))),
    looks: RATES.flatMap((rate) => LOOKS.map((ticks, look) => ({
      rate, ticks,
      paid: { ...above(valid.map((w) => of(w.paid, rate, look) - 0.5)), median: median(valid.map((w) => of(w.paid, rate, look))) },
      free: { ...above(valid.map((w) => of(w.free, rate, look) - 0.5)), median: median(valid.map((w) => of(w.free, rate, look))) },
      better: above(valid.map((w) => of(w.free, rate, look) - of(w.paid, rate, look))),
    }))),
  },
};
console.log(JSON.stringify(summary, null, 1));
/** The median says enough about the lengths, one for each living program. */
const short = (side: Side | null) => side && { ...side, lengths: undefined, length: side.lengths.length ? length(side) : null };
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows: rows.map((r) => ({ ...r, paid: short(r.paid), free: short(r.free) })) })}\n`);
