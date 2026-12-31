/** Preregistered analysis: needs seeds 129001 to 129300 of runs/129; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Descendants of the rare program and of the common one. */
type Look = [rare: number, common: number];
/** Games where the first program is the rare one, and where the second is; each with its looks. */
interface Life { first: Look[][]; second: Look[][] }
interface Row { seed: number; living: number; two: { times: number[]; length: number[]; sick: Life; healthy: Life; light: Look[][] } | null }
type Health = 'sick' | 'healthy';
/** Ticks of the looks, as in run.ts; the tests use the third. */
const LOOKS = [250, 500, 1_000, 2_000];
const MAIN = 2;
/** Common founders for each rare one. */
const ODDS = 9;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/129/${129_001 + i}.json`), 'utf8')));
const worlds = rows.flatMap((r) => (r.two ? [r.two] : []));
const mean = (values: number[]) => values.reduce((t, v) => t + v, 0) / values.length;
/** Change in the log odds of the rare program since the start; null if nobody is left. */
const change = ([rare, common]: Look) => (rare + common === 0 ? null : Math.log((rare + 0.5) / (common + 0.5)) + Math.log(ODDS));
/** Mean change over the games with someone alive, with the same weight to each program as the rare one, so that being the better one cancels out; null if a program has no such game. */
const gain = (w: (typeof worlds)[number], health: Health, look: number) => {
  const each = (['first', 'second'] as const).map((side) => w[health][side].flatMap((game) => change(game[look]) ?? []));
  return each.some((v) => v.length === 0) ? null : mean(each.map(mean));
};
const valid = worlds.flatMap((w) => {
  const [sick, healthy] = [gain(w, 'sick', MAIN), gain(w, 'healthy', MAIN)];
  const light = w.light.flatMap((game) => change(game[MAIN]) ?? []);
  return sick === null || healthy === null || light.length === 0 ? [] : [{ w, sick, healthy, light: mean(light) }];
});
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const games = (health: Health, look: number) => {
  const all = valid.flatMap(({ w }) => [...w[health].first, ...w[health].second].map((g) => g[look]));
  const some = all.filter(([rare, common]) => rare + common > 0);
  const gains = valid.flatMap(({ w }) => gain(w, health, look) ?? []);
  return {
    ticks: LOOKS[look], games: all.length, empty: all.length - some.length, rareMajority: some.filter(([rare, common]) => rare > common).length,
    rareGone: some.filter(([rare]) => rare === 0).length, commonGone: some.filter(([, common]) => common === 0).length,
    gains: { worlds: gains.length, up: gains.filter((v) => v > 0).length, median: median(gains) },
  };
};
const each = (health: Health) => LOOKS.map((_, look) => games(health, look));
const summary = {
  worlds: worlds.length,
  valid: valid.length,
  control: above(valid.map((v) => v.light)),
  main1: above(valid.map((v) => v.sick)),
  main2: above(valid.map((v) => v.sick - v.healthy)),
  secondary: { healthy: above(valid.map((v) => v.healthy)), games: { sick: each('sick'), healthy: each('healthy') } },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
