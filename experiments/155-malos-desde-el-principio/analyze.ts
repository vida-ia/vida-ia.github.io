/** Preregistered analysis: needs seeds 155001 to 155240 of runs/155; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; share is the average of the living that mix during it. */
interface Look { share: number | null; mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Parasites that start mild and evolve, or that are harsh from the start to the end. */
const KINDS = ['evolve', 'harsh'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Look[]>;
interface Row { seed: number; games: Games | null }
const STRETCH = 8_000;
/** The first stretch, and the last. */
const [FIRST, LAST] = [0, 8];
const rows = Array.from({ length: 240 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/155/${155_001 + i}.json`), 'utf8')));
/** Without hosts nobody could win. */
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => games[kind][LAST].share !== null && games[kind][FIRST].share !== null) ? [games] : []));
/** Mixing has the majority. */
const taken = (looks: Look[], at: number) => Number((looks[at].share ?? 0) > 0.5);
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const count = (test: (games: Games) => boolean) => valid.filter(test).length;
const later = (looks: Look[]) => taken(looks, LAST) - taken(looks, FIRST);
const summary = {
  valid: valid.length,
  /** Harsh parasites kill more in the first stretch. */
  control: above(valid.map((g) => g.harsh[FIRST].killed - g.evolve[FIRST].killed)),
  /** Of the worlds that mixing has in the first stretch with only one of the two parasites, those with the harsh ones. */
  main1: above(valid.map((g) => taken(g.harsh, FIRST) - taken(g.evolve, FIRST))),
  /** What mixing wins or loses from the first stretch to the last is more with those that evolve. */
  main2: above(valid.map((g) => later(g.evolve) - later(g.harsh))),
  /** No prediction: of the worlds that mixing has at the end with only one of the two, those with the ones that evolve. */
  end: above(valid.map((g) => taken(g.evolve, LAST) - taken(g.harsh, LAST))),
  /** No prediction: of the worlds that change from the first stretch to the last, those that mixing wins. */
  moves: Object.fromEntries(KINDS.map((kind) => [kind, above(valid.map((g) => later(g[kind])))])),
  secondary: Object.fromEntries(KINDS.map((kind) => [kind, {
    stretches: Array.from({ length: LAST + 1 }, (_, at) => ({
      ticks: (at + 1) * STRETCH, taken: count((g) => taken(g[kind], at) === 1),
      gained: at === 0 ? null : count((g) => taken(g[kind], at) > taken(g[kind], at - 1)), lost: at === 0 ? null : count((g) => taken(g[kind], at) < taken(g[kind], at - 1)),
      ...Object.fromEntries((['share', 'hosts', 'parasites', 'brood', 'killed'] as const).map((m) => [m, median(valid.map((g) => g[kind][at][m] ?? 0))])),
    })),
    /** Of the worlds that mixing had in the first stretch, those that it has at the end. */
    kept: { had: count((g) => taken(g[kind], FIRST) === 1), has: count((g) => taken(g[kind], FIRST) === 1 && taken(g[kind], LAST) === 1) },
  }])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
