/** Preregistered analysis: needs seeds 151001 to 151300 of runs/151; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { median, spearman, superiority } from '../stats.ts';
import { withinStrata } from './strata.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Look { mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
/** Late is the share of the living that mix, averaged over the last 8,000 ticks. */
interface Game { late: number | null; looks: Look[] }
interface Row { seed: number; before: { length: number; calm: (number | null)[] } | null; games: Game[] | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/151/${151_001 + i}.json`), 'utf8')));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const there = (values: (number | null)[]) => values.flatMap((v) => v ?? []);
/** Chance that mixing takes the majority, by the rule fixed with the worlds of experiment 149. */
const chance = (length: number, calm: number) => 1 / (1 + Math.exp(-(3.4 - 0.34 * length + 8.4 * calm)));
/** Worlds under this chance are those where it should hardly ever do so, and the most that may. */
const LOW = 0.1;
const MOST = 0.15;
const GROUP = 20;
const ROUNDS = 9_999;
const valid = rows.flatMap(({ before, games }) => {
  if (!before || !games) return [];
  const [calm, late] = [there(before.calm), there(games.map((g) => g.late))];
  if (calm.length === 0 || late.length === 0) return [];
  return [{ length: before.length, calm: mean(calm), share: mean(late), games: late, chance: chance(before.length, mean(calm)) }];
});
type World = (typeof valid)[number];
const column = (key: 'length' | 'calm' | 'share' | 'chance') => valid.map((w) => w[key]);
const taken = (w: World) => w.share > 0.5;
const count = (worlds: World[]) => ({ worlds: worlds.length, taken: worlds.filter(taken).length });
/** Chance of so few or fewer if each of n had the chance q. */
function few(wins: number, n: number, q: number): number {
  let [total, logWays] = [0, 0];
  for (let k = 0; k <= wins; k++) {
    total += Math.exp(logWays + k * Math.log(q) + (n - k) * Math.log(1 - q));
    logWays += Math.log(n - k) - Math.log(k + 1);
  }
  return Math.min(1, total);
}
const low = count(valid.filter((w) => w.chance < LOW));
const both = valid.filter((w) => w.games.length === 2);
const summary = {
  valid: valid.length,
  /** Two games of the same world end alike. */
  control: withinStrata(both.map(() => 0), both.map((w) => w.games[0]), both.map((w) => w.games[1]), both.length, ROUNDS, new Rng(1)),
  /** Among worlds of about the same length, more mix in the end where more of those that mix were left without parasites. */
  main1: withinStrata(column('length'), column('calm'), column('share'), GROUP, ROUNDS, new Rng(2)),
  /** Among worlds that bear mixing about the same, more mix in the end where programs are shorter. */
  main2: withinStrata(column('calm'), column('length'), column('share'), GROUP, ROUNDS, new Rng(3)),
  /** Mixing hardly ever takes the majority where the rule says so. */
  main3: { ...low, p: few(low.taken, low.worlds, MOST) },
  secondary: {
    taken: count(valid),
    bands: [[0, 0.1], [0.1, 0.3], [0.3, 0.5], [0.5, 1.01]].map(([from, to]) => {
      const some = valid.filter((w) => w.chance >= from && w.chance < to);
      return { from, to, ...count(some), expected: some.length > 0 ? mean(some.map((w) => w.chance)) : null };
    }),
    /** Chance that a world that mixing takes had been given more than one that it does not. */
    told: superiority(valid.filter(taken).map((w) => w.chance), valid.filter((w) => !taken(w)).map((w) => w.chance)),
    alone: { length: spearman(column('length'), column('share')), calm: spearman(column('calm'), column('share')), each: spearman(column('length'), column('calm')) },
    medians: { length: median(column('length')), calm: median(column('calm')), share: median(column('share')) },
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
