/** Preregistered analysis: needs seeds 154001 to 154240 of runs/154; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; share is the average of the living that mix during it. */
interface Look { share: number | null; mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Parasites that leave more young at no cost, or that live less for it. */
const KINDS = ['free', 'paid'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Look[]>;
interface Row { seed: number; games: Games | null }
const STRETCH = 8_000;
/** The stretch at 24,000 ticks, and the last. */
const [BEFORE, LAST] = [2, 8];
/** With a price, mixing should have fewer worlds than this share of them. */
const MOST = 0.15;
const rows = Array.from({ length: 240 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/154/${154_001 + i}.json`), 'utf8')));
/** Without hosts nobody could win. */
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => games[kind][LAST].share !== null && games[kind][BEFORE].share !== null) ? [games] : []));
/** Mixing has the majority. */
const taken = (looks: Look[], at: number) => Number((looks[at].share ?? 0) > 0.5);
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Chance of so few or fewer if each of n had the chance q. */
function few(wins: number, n: number, q: number): number {
  let [total, logWays] = [0, 0];
  for (let k = 0; k <= wins; k++) {
    total += Math.exp(logWays + k * Math.log(q) + (n - k) * Math.log(1 - q));
    logWays += Math.log(n - k) - Math.log(k + 1);
  }
  return Math.min(1, total);
}
const count = (test: (games: Games) => boolean) => valid.filter(test).length;
const paid = count((g) => taken(g.paid, LAST) === 1);
const later = (looks: Look[]) => taken(looks, LAST) - taken(looks, BEFORE);
const summary = {
  valid: valid.length,
  /** Parasites end up leaving fewer young if it has a price. */
  control: above(valid.map((g) => g.free[LAST].brood - g.paid[LAST].brood)),
  /** Of the worlds that mixing has at the end with only one of the two parasites, those with the ones that do not pay. */
  main1: above(valid.map((g) => taken(g.free, LAST) - taken(g.paid, LAST))),
  /** With a price, mixing has few worlds at the end. */
  main2: { worlds: valid.length, taken: paid, p: few(paid, valid.length, MOST) },
  /** What mixing wins or loses from 24,000 ticks to the end is more without a price. */
  main3: above(valid.map((g) => later(g.free) - later(g.paid))),
  secondary: Object.fromEntries(KINDS.map((kind) => [kind, {
    stretches: Array.from({ length: LAST + 1 }, (_, at) => ({
      ticks: (at + 1) * STRETCH, taken: count((g) => taken(g[kind], at) === 1),
      gained: at === 0 ? null : count((g) => taken(g[kind], at) > taken(g[kind], at - 1)), lost: at === 0 ? null : count((g) => taken(g[kind], at) < taken(g[kind], at - 1)),
      ...Object.fromEntries((['share', 'hosts', 'parasites', 'brood', 'killed'] as const).map((m) => [m, median(valid.map((g) => g[kind][at][m] ?? 0))])),
    })),
    /** Of the worlds that mixing had at 24,000 ticks, those that it has at the end. */
    kept: { had: count((g) => taken(g[kind], BEFORE) === 1), has: count((g) => taken(g[kind], BEFORE) === 1 && taken(g[kind], LAST) === 1) },
  }])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
