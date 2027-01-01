/** Preregistered analysis: needs seeds 152001 to 152300 of runs/152; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Look { mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Late is the share of the living that mix, averaged over the last 8,000 ticks. */
interface Game { late: number | null; looks: Look[] }
/** Programs of a population: their length, how well they bear mixing without parasites, and the games with them. */
interface Side { length: number; calm: (number | null)[]; games: Game[] }
/** Ancestors that bred alone, or that always mixed. */
const KINDS = ['alone', 'mixed'] as const;
type Kind = (typeof KINDS)[number];
type Row = { seed: number } & Record<Kind, Side | null>;
const LOOKS = [2_000, 8_000, 16_000, 24_000];
const END = 3;
/** Share of all worlds that the change may move and still count as nothing that matters. */
const MARGIN = 0.1;
const ROUNDS = 10_000;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/152/${152_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const there = (values: (number | null)[]) => values.flatMap((v) => v ?? []);
const look = (side: Side, at: number, measure: 'mixers' | 'hosts' | 'parasites' | 'brood' | 'killed') => mean(side.games.map((g) => g.looks[at][measure]));
const read = (side: Side | null) => {
  if (!side) return null;
  const [calms, lates] = [there(side.calm), there(side.games.map((g) => g.late))];
  if (calms.length === 0 || lates.length === 0) return null;
  const [calm, share] = [mean(calms), mean(lates)];
  // The rule of experiment 151, as it was fixed there.
  return { side, length: side.length, calm, share, taken: Number(share > 0.5), promised: 1 / (1 + Math.exp(-(3.4 - 0.34 * side.length + 8.4 * calm))) };
};
type World = NonNullable<ReturnType<typeof read>>;
const valid = rows.flatMap((row) => {
  const [alone, mixed] = [read(row.alone), read(row.mixed)];
  return alone && mixed ? [{ alone, mixed }] : [];
});
/** What changes in each world when its ancestors mixed. */
const change = (of: (w: World) => number) => valid.map(({ alone, mixed }) => of(mixed) - of(alone));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Average, with its 95 % interval from drawing worlds again. */
const average = (values: number[], rng: Rng) => {
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { mean: mean(values), from: drawn[Math.floor(ROUNDS * 0.025)], to: drawn[Math.ceil(ROUNDS * 0.975) - 1] };
};
const real = average(change((w) => w.taken), new Rng(1));
const short = average(change((w) => w.taken - w.promised), new Rng(2));
const summary = {
  valid: valid.length,
  /** Programs whose ancestors mixed bear mixing better. */
  control: above(change((w) => w.calm)),
  /** How many more worlds mixing takes; the whole interval has to be within the margin. */
  main1: { ...real, met: real.from > -MARGIN && real.to < MARGIN },
  /** The same less what the rule promises; the whole interval has to be under nothing. */
  main2: { ...short, promised: mean(change((w) => w.promised)), met: short.to < 0 },
  secondary: {
    taken: Object.fromEntries(KINDS.map((kind) => [kind, valid.filter((w) => w[kind].taken).length])),
    moves: above(change((w) => w.taken)),
    share: above(change((w) => w.share)),
    length: above(change((w) => w.length)),
    killed: above(change((w) => look(w.side, END, 'killed'))),
    /** Whether more mix, at each look. */
    early: LOOKS.map((ticks, at) => ({ ticks, ...above(change((w) => look(w.side, at, 'mixers') / Math.max(1, look(w.side, at, 'hosts')))) })),
    medians: Object.fromEntries(KINDS.map((kind) => [kind, {
      length: median(valid.map((w) => w[kind].length)), calm: median(valid.map((w) => w[kind].calm)), share: median(valid.map((w) => w[kind].share)),
      looks: LOOKS.map((ticks, at) => ({ ticks, ...Object.fromEntries((['mixers', 'hosts', 'parasites', 'brood', 'killed'] as const).map((m) => [m, median(valid.map((w) => look(w[kind].side, at, m)))])) })),
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
