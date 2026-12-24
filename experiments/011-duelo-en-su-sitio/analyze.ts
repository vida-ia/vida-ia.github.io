/** Preregistered analysis: reads the 42 worlds of runs/011 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const { thieves }: { thieves: { factor: number; seed: number; wins: number | null }[] } =
  JSON.parse(readFileSync(path('../010-replica-mutacion/results.json'), 'utf8'));

const worlds = thieves.filter((t) => t.wins !== null).map(({ factor, seed, wins }) => {
  const { armed, neutral }: { armed: number[]; neutral: number[] } =
    JSON.parse(readFileSync(path(`../../runs/011/${seed}.json`), 'utf8'));
  return { factor, world: seed, before: wins!, wins: armed.filter((s) => s > 0.5).length, medianShare: median(armed), armed, neutral };
});
const adaptive = (list: typeof worlds) => list.filter((w) => w.wins >= 10).length;
const [fast, normal] = [4, 1].map((factor) => worlds.filter((w) => w.factor === factor));
const decided = worlds.flatMap((w) => w.neutral).filter((s) => s !== 0.5);
const neutralWins = decided.filter((s) => s > 0.5).length;
const doubtful = fast.filter((w) => w.before < 15);
const known = normal.filter((w) => w.before >= 15);
const summary = {
  neutral: { wins: neutralWins, of: decided.length, p: binomialP(neutralWins, decided.length) },
  positiveControl: { adaptive: adaptive(known), of: known.length },
  primary: { adaptive: adaptive(doubtful), harmful: doubtful.filter((w) => w.wins <= 2).length, of: doubtful.length },
  arms: { fast: adaptive(fast), fastOf: fast.length, normal: adaptive(normal), normalOf: normal.length, p: fisherP(adaptive(fast), fast.length, adaptive(normal), normal.length) },
};
console.log(JSON.stringify(summary));
for (const w of worlds) console.log(`x${w.factor}`, w.world, 'before', `${w.before}/20`, 'in place', `${w.wins}/12`, 'share', w.medianShare.toFixed(2));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds }, null, 1)}\n`);
