/** Preregistered analysis: needs the 80 worlds of runs/014 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, permutationP, superiority } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Result {
  seed: number; emergedBy: number | null; origins: number[];
  history: { tick: number; ready: number; armed: number }[]; armedShares: number[] | null;
}
const worlds = Array.from({ length: 80 }, (_, i) => {
  const world: Result = JSON.parse(readFileSync(path(`../../runs/014/${13001 + i}.json`), 'utf8'));
  return { ...world, wins: world.armedShares && world.armedShares.filter((s) => s > 0.5).length };
});
const thieves = worlds.filter((w) => w.emergedBy !== null);
const failed = worlds.filter((w) => w.emergedBy === null);
const readyAt = (list: typeof worlds, tick: number) => list.map((w) => w.history.find((h) => h.tick === tick)!.ready);
const [readyThieves, readyFailed] = [readyAt(thieves, 10_000), readyAt(failed, 10_000)];
const evaluable = failed.filter((w) => w.wins !== null && w.origins.length > 0);
const advantageous = evaluable.filter((w) => w.wins! >= 10).length;
const describe = (list: typeof worlds) => ({
  worlds: list.length, withOrigins: list.filter((w) => w.origins.length > 0).length,
  medianOrigins: median(list.map((w) => w.origins.length)), totalOrigins: list.reduce((sum, w) => sum + w.origins.length, 0),
  medianFirst: median(list.filter((w) => w.origins.length > 0).map((w) => w.origins[0])),
  medianReady: Array.from({ length: 10 }, (_, k) => median(readyAt(list, 5_000 * (k + 1)))),
});
const summary = {
  sight: {
    medianThieves: median(readyThieves), medianFailed: median(readyFailed),
    superiority: superiority(readyThieves, readyFailed), p: permutationP(readyThieves, readyFailed, 100_000, new Rng(14)),
  },
  chance: {
    advantageous, harmful: evaluable.filter((w) => w.wins! <= 2).length, of: evaluable.length,
    p: binomialP(advantageous, evaluable.length), notEvaluable: failed.length - evaluable.length,
  },
  thieves: describe(thieves), failed: describe(failed),
};
console.log(JSON.stringify(summary, null, 1));
for (const w of failed) console.log(w.seed, 'origins', w.origins.length, 'wins', w.wins ?? '-', 'share', w.armedShares ? median(w.armedShares).toFixed(2) : '-');
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds }, null, 1)}\n`);
