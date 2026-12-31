/** Preregistered analysis: needs seeds 148001 to 148300 of runs/148; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Look { mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Late is the share of the living that mix, averaged over the last 8,000 ticks. */
interface Game { late: number | null; looks: Look[] }
/** Free programs grow; kept ones stay as long as they were, with parasites that evolve or, in keptMark, that do not. */
const KINDS = ['free', 'kept', 'keptMark'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Game[]>;
interface Row { seed: number; games: Games | null }
/** Ticks of the looks, as in run.ts. */
const LOOKS = [2_000, 8_000, 16_000, 24_000];
const END = 3;
/** The share of worlds may be this far from one half and still count as no difference. */
const MARGIN = 0.1;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/148/${148_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const late = (games: Games, kind: Kind) => games[kind].flatMap((g) => (g.late === null ? [] : [g.late]));
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => late(games, kind).length > 0) ? [games] : []));
const share = (games: Games, kind: Kind) => mean(late(games, kind));
/** Mixing has the majority. */
const taken = (games: Games, kind: Kind) => share(games, kind) > 0.5;
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const at = (games: Games, kind: Kind, measure: keyof Look, look = END) => {
  const values = games[kind].flatMap((g) => g.looks[look][measure] ?? []);
  return values.length > 0 ? mean(values) : null;
};
const middle = (kind: Kind, measure: keyof Look, look = END) => {
  const values = valid.flatMap((g) => at(g, kind, measure, look) ?? []);
  return values.length > 0 ? median(values) : null;
};
const more = above(valid.map((g) => share(g, 'kept') - share(g, 'free')));
/** Whether more mix where programs are shorter. */
const lengthAndMixing = (kind: Kind) => {
  const known = valid.filter((g) => at(g, kind, 'length') !== null);
  return spearman(known.map((g) => at(g, kind, 'length')!), known.map((g) => share(g, kind)));
};
const summary = {
  valid: valid.length,
  /** Programs that are free to grow end up longer. */
  control: above(valid.map((g) => (at(g, 'free', 'length') ?? 0) - (at(g, 'kept', 'length') ?? 0))),
  /** Keeping programs from growing does not change how many mix; if it does, p of more says which way. */
  main1: { ...more, equivalence: equivalenceP(more.wins, more.worlds, MARGIN) },
  /** With programs that cannot grow, of the worlds where mixing has the majority with only one kind of parasites, those where they evolve. */
  main2: above(valid.map((g) => Number(taken(g, 'kept')) - Number(taken(g, 'keptMark')))),
  secondary: {
    majority: Object.fromEntries(KINDS.map((kind) => [kind, valid.filter((g) => taken(g, kind)).length])),
    /** Of the worlds where mixing has the majority in only one, those where programs keep their length. */
    majorityMoves: above(valid.map((g) => Number(taken(g, 'kept')) - Number(taken(g, 'free')))),
    share: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => share(g, kind)))])),
    lengthAndMixing: { free: lengthAndMixing('free'), kept: lengthAndMixing('kept') },
    looks: LOOKS.map((ticks, look) => ({
      ticks, ...Object.fromEntries(KINDS.map((kind) => [kind, Object.fromEntries((['mixers', 'length', 'hosts', 'parasites', 'brood', 'killed'] as const).map((m) => [m, middle(kind, m, look)]))])),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
