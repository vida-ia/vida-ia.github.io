/** Preregistered analysis: needs seeds 149001 to 149300 of runs/149; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Look { mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Late is the share of the living that mix, averaged over the last 8,000 ticks. */
interface Game { late: number | null; looks: Look[] }
/** Programs as they were, and the same with filler that never runs. */
const KINDS = ['plain', 'filled'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Game[]>;
interface Row { seed: number; games: Games | null }
/** Ticks of the looks, as in run.ts. */
const LOOKS = [2_000, 8_000, 16_000, 24_000];
const END = 3;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/149/${149_001 + i}.json`), 'utf8')));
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
const less = (measure: keyof Look) => above(valid.map((g) => (at(g, 'plain', measure) ?? 0) - (at(g, 'filled', measure) ?? 0)));
const known = valid.filter((g) => at(g, 'plain', 'length', 0) !== null);
const summary = {
  valid: valid.length,
  /** Programs with filler are still longer at the end. */
  control: above(valid.map((g) => (at(g, 'filled', 'length') ?? 0) - (at(g, 'plain', 'length') ?? 0))),
  /** Of the worlds where mixing has the majority in only one kind of games, those without filler. */
  main1: above(valid.map((g) => Number(taken(g, 'plain')) - Number(taken(g, 'filled')))),
  /** Parasites kill fewer where programs have filler. */
  main2: less('killed'),
  secondary: {
    majority: Object.fromEntries(KINDS.map((kind) => [kind, valid.filter((g) => taken(g, kind)).length])),
    share: { ...Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => share(g, kind)))])), more: above(valid.map((g) => share(g, 'plain') - share(g, 'filled'))) },
    /** With filler, parasites end up leaving fewer young. */
    brood: less('brood'),
    /** Whether, without filler, more mix where programs are shorter at 2,000 ticks. */
    lengthAndMixing: spearman(known.map((g) => at(g, 'plain', 'length', 0)!), known.map((g) => share(g, 'plain'))),
    looks: LOOKS.map((ticks, look) => ({
      ticks, ...Object.fromEntries(KINDS.map((kind) => [kind, Object.fromEntries((['mixers', 'length', 'hosts', 'parasites', 'brood', 'killed'] as const).map((m) => [m, middle(kind, m, look)]))])),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
