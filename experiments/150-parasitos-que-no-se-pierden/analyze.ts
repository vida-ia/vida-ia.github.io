/** Preregistered analysis: needs seeds 150001 to 150240 of runs/150; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Look { mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Late is the share of the living that mix, averaged over the last 8,000 ticks. */
interface Game { late: number | null; looks: Look[] }
/** Programs as they were and, with filler that never runs, parasites that mind each difference as always or less. */
const KINDS = ['plain', 'strict', 'lenient'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Game[]>;
interface Row { seed: number; games: Games | null }
/** Ticks of the looks, as in run.ts. */
const LOOKS = [2_000, 8_000, 16_000, 24_000];
const END = 3;
const rows = Array.from({ length: 240 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/150/${150_001 + i}.json`), 'utf8')));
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
const more = (a: Kind, b: Kind, measure: keyof Look) => above(valid.map((g) => (at(g, a, measure) ?? 0) - (at(g, b, measure) ?? 0)));
const moves = (a: Kind, b: Kind) => above(valid.map((g) => Number(taken(g, a)) - Number(taken(g, b))));
const shares = (a: Kind, b: Kind) => above(valid.map((g) => share(g, a) - share(g, b)));
const summary = {
  valid: valid.length,
  /** Lenient parasites kill more. */
  control: more('lenient', 'strict', 'killed'),
  /** Of the worlds where mixing has the majority with only one of the two parasites, those with the lenient. */
  main1: moves('lenient', 'strict'),
  /** More mix with the lenient. */
  main2: shares('lenient', 'strict'),
  secondary: {
    majority: Object.fromEntries(KINDS.map((kind) => [kind, valid.filter((g) => taken(g, kind)).length])),
    share: Object.fromEntries(KINDS.map((kind) => [kind, median(valid.map((g) => share(g, kind)))])),
    /** Long programs with lenient parasites against short ones. */
    againstPlain: { majority: moves('lenient', 'plain'), share: shares('lenient', 'plain'), killed: more('lenient', 'plain', 'killed') },
    /** With lenient parasites, whether more mix where they kill more. */
    killedAndMixing: spearman(valid.map((g) => at(g, 'lenient', 'killed') ?? 0), valid.map((g) => share(g, 'lenient'))),
    looks: LOOKS.map((ticks, look) => ({
      ticks, ...Object.fromEntries(KINDS.map((kind) => [kind, Object.fromEntries((['mixers', 'length', 'hosts', 'parasites', 'brood', 'killed'] as const).map((m) => [m, middle(kind, m, look)]))])),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
