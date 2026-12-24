/** Preregistered analysis: needs the 150 worlds in runs/048; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const read = (relative: string) => JSON.parse(readFileSync(fileURLToPath(new URL(relative, import.meta.url)), 'utf8'));
interface Row { seed: number; at: number[]; starts: { each: number; stocked: boolean; shares: (number | null)[] }[] }
const seeds = [...Array.from({ length: 90 }, (_, i) => 45_001 + i), ...Array.from({ length: 60 }, (_, i) => 47_001 + i)];
const rows: Row[] = seeds.map((seed) => read(`../../runs/048/${seed}.json`));
const MOMENTS = [1_000, 3_000];
const cells = rows.map((r) => r.starts.flatMap(({ each, stocked, shares }) =>
  MOMENTS.map((ticks) => ({ each, stocked, ticks, share: shares[r.at.indexOf(ticks)] }))));
type Cell = { each: number; stocked: boolean; ticks: number; share: number };
const valid = cells.filter((world): world is Cell[] => world.every((c) => c.share !== null));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** In how many worlds the full-world side of a factor gives the descendants more; ties are left out. */
const effect = (asFull: (c: Cell) => boolean, among: (c: Cell) => boolean = () => true) => {
  const gains = valid.map((world) => {
    const seen = world.filter(among);
    return mean(seen.filter(asFull).map((c) => c.share)) - mean(seen.filter((c) => !asFull(c)).map((c) => c.share));
  });
  const decided = gains.filter((g) => Math.abs(g) > 1e-9);
  const wins = decided.filter((g) => g > 0).length;
  return { worlds: decided.length, wins, mean: mean(gains), median: median(gains), p: decided.length ? binomialP(wins, decided.length) : 1 };
};
const crowd = (c: Cell) => c.each === 600;
const hungry = (c: Cell) => !c.stocked;
const long = (c: Cell) => c.ticks === 3_000;
/** The empty-world duel is the one already published, seed by seed. */
const published = new Map<number, number>([
  ...seeds.slice(0, 90).map((seed): [number, number] => [seed, read(`../../runs/045/${seed}.json`).duels.lastAgainstFirst]),
  ...seeds.slice(90).map((seed): [number, number] => [seed, read(`../../runs/047/${seed}.json`).duels.laterAgainstFirst.empty]),
]);
const repeated = rows.filter((r) => r.starts[0].shares[r.at.indexOf(1_000)] === published.get(r.seed)).length;
const summary = {
  valid: valid.length, repeated,
  crowd: effect(crowd), noFood: effect(hungry), longer: effect(long),
  parts: {
    crowdWithFood: effect(crowd, (c) => c.stocked), crowdWithoutFood: effect(crowd, hungry),
    noFoodWithFew: effect(hungry, (c) => !crowd(c)), noFoodWithMany: effect(hungry, crowd),
    longerWithFew: effect(long, (c) => !crowd(c)), longerWithMany: effect(long, crowd),
  },
  starts: rows[0].starts.map(({ each, stocked }, i) => ({
    each, stocked,
    moments: rows[0].at.map((tick, m) => {
      const shares = rows.map((r) => r.starts[i].shares[m]).filter((s) => s !== null);
      return { tick, worlds: shares.length, wins: shares.filter((s) => s > 0.5).length, mean: mean(shares) };
    }),
  })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(fileURLToPath(new URL('./results.json', import.meta.url)), `${JSON.stringify({ summary, rows })}\n`);
