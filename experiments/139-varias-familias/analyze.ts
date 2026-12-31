/** Preregistered analysis: needs seeds 139001 to 139300 of runs/139; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Living of each family at each look; with parasites, and with as many deaths but of anyone. */
interface Pair { sick: number[][]; chance: number[][]; deaths: number }
interface Game { healthy: number[][]; middle: Pair; high: Pair }
interface Row { seed: number; living: number; games: Game[] | null }
const WAYS = {
  healthy: (g: Game) => g.healthy, middle: (g: Game) => g.middle.sick, middleChance: (g: Game) => g.middle.chance,
  high: (g: Game) => g.high.sick, highChance: (g: Game) => g.high.chance,
};
type Way = keyof typeof WAYS;
/** Ticks of the looks, as in run.ts; the tests use the third. */
const LOOKS = [500, 1_000, 2_000, 4_000];
const MAIN = 2;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/139/${139_001 + i}.json`), 'utf8')));
/** Worlds with enough families that can live alone. */
const valid = rows.flatMap(({ games }) => (games ? [games] : []));
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
/** Families with someone alive. */
const alive = (left: number[]) => left.filter((n) => n > 0).length;
/** How many families of the same size would be as varied; none if nobody is alive. */
const even = (left: number[]) => (sum(left) ? 1 / sum(left.map((n) => (n / sum(left)) ** 2)) : 0);
const mean = (games: Game[], way: Way, look: number, measure: (left: number[]) => number) => sum(games.map((g) => measure(WAYS[way](g)[look]))) / games.length;
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Worlds where the first way keeps more families than the second. */
const more = (a: Way, b: Way, look = MAIN, measure = alive) => above(valid.map((games) => mean(games, a, look, measure) - mean(games, b, look, measure)));
const all = valid.flat();
const summary = {
  valid: valid.length,
  /** Many deaths of anyone take families away. */
  control: more('healthy', 'highChance'),
  /** Parasites of middle strength keep more families than a healthy world. */
  main1: more('middle', 'healthy'),
  /** And more than as many deaths of anyone. */
  main2: more('middle', 'middleChance'),
  /** Stronger parasites keep fewer than a healthy world. */
  main3: more('healthy', 'high'),
  secondary: LOOKS.map((ticks, look) => ({
    ticks,
    ...Object.fromEntries((Object.keys(WAYS) as Way[]).map((way) => [way, {
      alive: sum(all.map((g) => alive(WAYS[way](g)[look]))) / all.length, even: sum(all.map((g) => even(WAYS[way](g)[look]))) / all.length,
      empty: all.filter((g) => alive(WAYS[way](g)[look]) === 0).length, games: all.length,
    }])),
    ...Object.fromEntries(([['alive', alive], ['even', even]] as const).map(([name, measure]) => [`${name}Tests`, {
      middleHealthy: more('middle', 'healthy', look, measure), middleChance: more('middle', 'middleChance', look, measure),
      healthyHigh: more('healthy', 'high', look, measure), highChance: more('high', 'highChance', look, measure),
    }])),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
