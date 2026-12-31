/** Preregistered analysis: needs seeds 147001 to 147300 of runs/147; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Look { mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Late is the share of the living that mix, averaged over the last 8,000 ticks. */
interface Game { late: number | null; looks: Look[] }
type Kind = 'evolve' | 'mark';
type Games = Record<Kind, Game[]>;
interface Row { seed: number; games: Games | null }
/** Ticks of the looks, as in run.ts. */
const LOOKS = [2_000, 8_000, 16_000, 24_000];
const END = 3;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/147/${147_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const late = (games: Games, kind: Kind) => games[kind].flatMap((g) => (g.late === null ? [] : [g.late]));
const valid = rows.flatMap(({ games }) => (games && late(games, 'evolve').length > 0 && late(games, 'mark').length > 0 ? [games] : []));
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
const middle = (worlds: Games[], kind: Kind, measure: keyof Look, look = END) => {
  const values = worlds.flatMap((g) => at(g, kind, measure, look) ?? []);
  return values.length > 0 ? median(values) : null;
};
const count = (kind: Kind) => valid.filter((g) => taken(g, kind)).length;
const known = valid.filter((g) => at(g, 'evolve', 'length') !== null);
const summary = {
  valid: valid.length,
  /** The number that evolves ends up over the one that does nothing. */
  control: above(valid.map((g) => (at(g, 'evolve', 'brood') ?? 0) - (at(g, 'mark', 'brood') ?? 0))),
  majority: { evolve: count('evolve'), mark: count('mark') },
  /** Of the worlds where mixing has the majority with only one kind of parasites, those where they evolve. */
  main1: above(valid.map((g) => Number(taken(g, 'evolve')) - Number(taken(g, 'mark')))),
  /** Even with parasites that evolve, most worlds are for those that breed alone. */
  main2: above(valid.map((g) => 0.5 - share(g, 'evolve'))),
  secondary: {
    share: { evolve: median(valid.map((g) => share(g, 'evolve'))), mark: median(valid.map((g) => share(g, 'mark'))), more: above(valid.map((g) => share(g, 'evolve') - share(g, 'mark'))) },
    /** Worlds by the share that mixes when parasites evolve: up to a tenth, two tenths and so on. */
    spread: (['evolve', 'mark'] as const).map((kind) => Array.from({ length: 10 }, (_, i) => valid.filter((g) => Math.min(9, Math.floor(share(g, kind) * 10)) === i).length)),
    /** Whether programs are shorter where more mix. */
    lengthAndMixing: spearman(known.map((g) => at(g, 'evolve', 'length')!), known.map((g) => share(g, 'evolve'))),
    length: { taken: middle(valid.filter((g) => taken(g, 'evolve')), 'evolve', 'length'), notTaken: middle(valid.filter((g) => !taken(g, 'evolve')), 'evolve', 'length'), mark: middle(valid, 'mark', 'length') },
    looks: LOOKS.map((ticks, look) => ({
      ticks, ...Object.fromEntries((['evolve', 'mark'] as const).map((kind) => [kind, Object.fromEntries((['mixers', 'length', 'hosts', 'parasites', 'brood', 'killed'] as const).map((m) => [m, middle(valid, kind, m, look)]))])),
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
