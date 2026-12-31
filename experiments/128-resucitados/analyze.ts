/** Preregistered analysis: needs seeds 128001 to 128300 of runs/128; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Programs of 500 or 5,000 ticks ago, or from before the parasites, against those of now; with the parasites of now or with none. */
const DUELS = ['sick500', 'healthy500', 'sick5000', 'healthy5000', 'sickFirst', 'healthyFirst'] as const;
type Duel = (typeof DUELS)[number];
/** Ticks of the looks, as in run.ts; the tests use the second. */
const LOOKS = [500, 1_000, 3_000];
const MAIN = 1;
/** Share of the programs that come back at each look; null if some repeat is empty by then. */
type Life = { parasites: number; length: { now: number; ago500: number; ago5000: number; first: number } } & Record<Duel, (number | null)[]>;
interface Row { seed: number; life: Life | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/128/${128_001 + i}.json`), 'utf8')));
/** Worlds where the population and its parasites live to the end, and no duel is empty at the main look. */
const valid = rows.flatMap((r) => (r.life && DUELS.every((d) => r.life![d][MAIN] !== null) ? [r.life] : []));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const share = (l: Life, d: Duel, look = MAIN) => l[d][look]!;
/** Worlds where the programs of now end as more than half. */
const nowWins = (d: Duel) => above(valid.map((l) => 0.5 - share(l, d)));
/** Worlds where the programs that come back do better in the first duel than in the second. */
const better = (a: Duel, b: Duel) => above(valid.map((l) => share(l, a) - share(l, b)));
const summary = {
  valid: valid.length,
  control: nowWins('sickFirst'),
  main1: better('healthy500', 'sick500'),
  main2: better('sick5000', 'healthy5000'),
  main3: nowWins('healthy5000'),
  secondary: {
    olderBetterSick: better('sick5000', 'sick500'),
    duels: Object.fromEntries(DUELS.map((d) => [d, LOOKS.map((ticks, look) => {
      const some = valid.filter((l) => l[d][look] !== null);
      return { ticks, worlds: some.length, nowWins: some.filter((l) => share(l, d, look) < 0.5).length, share: median(some.map((l) => share(l, d, look))) };
    })])),
    length: Object.fromEntries((['now', 'ago500', 'ago5000', 'first'] as const).map((w) => [w, median(valid.map((l) => l.length[w]))])),
    parasites: median(valid.map((l) => l.parasites)),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
