/** Preregistered analysis: needs seeds 143001 to 143300 of runs/143; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of the half that mixes and of the other. */
type Look = [mixers: number, alone: number];
interface Games { length: number; looks: Look[][] }
/** A population as it is, and without what can never run. */
interface Side { whole: Games; trimmed: Games }
interface World { alone: Side; mixed: Side }
interface Row { seed: number; alone: Side | null; mixed: Side | null }
const KINDS = {
  alone: (w: World) => w.alone.whole, aloneTrimmed: (w: World) => w.alone.trimmed,
  mixed: (w: World) => w.mixed.whole, mixedTrimmed: (w: World) => w.mixed.trimmed,
};
type Kind = keyof typeof KINDS;
/** Ticks of the looks, as in run.ts. The first is before nearly all the mixers without filler are gone. */
const LOOKS = [250, 500, 1_000, 3_000];
const [EARLY, MAIN] = [0, 2];
/** Shares of worlds this close to one half count as no difference. */
const MARGIN = 0.1;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/143/${143_001 + i}.json`), 'utf8')));
/** Share of the living in the half that mixes, averaged over the games with someone alive; null if there are none. */
const share = (w: World, kind: Kind, look: number) => {
  const some = KINDS[kind](w).looks.map((g) => g[look]).filter(([mixers, alone]) => mixers + alone > 0);
  return some.length === 0 ? null : some.reduce((sum, [mixers, alone]) => sum + mixers / (mixers + alone), 0) / some.length;
};
const kinds = Object.keys(KINDS) as Kind[];
const valid = rows.flatMap(({ alone, mixed }) => {
  const world = alone && mixed && { alone, mixed };
  return world && kinds.every((kind) => share(world, kind, EARLY) !== null && share(world, kind, MAIN) !== null) ? [world] : [];
});
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const of = (w: World, kind: Kind, look: number) => share(w, kind, look) ?? 0.5;
const better = (a: Kind, b: Kind, look: number) => above(valid.map((w) => of(w, a, look) - of(w, b, look)));
const habit = better('mixedTrimmed', 'aloneTrimmed', EARLY);
const summary = {
  valid: valid.length,
  /** As in experiment 142, mixing does better in the population that evolved mixing. */
  control: better('mixed', 'alone', MAIN),
  /** In that population, mixing does better with what never runs than without it. */
  main1: better('mixed', 'mixedTrimmed', MAIN),
  /** Without what never runs, mixing still does better in the population that evolved mixing; or no difference. */
  main2: { ...habit, sameP: equivalenceP(habit.wins, habit.worlds, MARGIN) },
  secondary: {
    length: Object.fromEntries(kinds.map((kind) => [kind, median(valid.map((w) => KINDS[kind](w).length))])),
    looks: LOOKS.map((ticks, look) => ({
      ticks,
      medians: Object.fromEntries(kinds.map((kind) => [kind, median(valid.map((w) => of(w, kind, look)))])),
      wins: Object.fromEntries(kinds.map((kind) => [kind, above(valid.map((w) => of(w, kind, look) - 0.5)).wins])),
      habit: better('mixed', 'alone', look), habitTrimmed: better('mixedTrimmed', 'aloneTrimmed', look),
      fillerMixed: better('mixed', 'mixedTrimmed', look), fillerAlone: better('alone', 'aloneTrimmed', look),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
