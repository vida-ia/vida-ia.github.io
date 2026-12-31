/** Preregistered analysis: needs seeds 130001 to 130300 of runs/130; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Descendants of the copies of the program and of all the others. */
type Look = [copies: number, others: number];
const ROLES = ['rare', 'common'] as const;
type Role = (typeof ROLES)[number];
const HEALTH = ['healthy', 'middle', 'strong'] as const;
type Health = (typeof HEALTH)[number];
type First = { times: number; others: number; light: Look[][] } & Record<Health, Record<Role, Look[][]>>;
interface Row { seed: number; living: number; first: First | null }
/** Ticks of the looks, as in run.ts; the tests use the second. */
const LOOKS = [250, 500, 1_000, 2_000];
const MAIN = 1;
/** Share of the founders that are copies of the program. */
const START: Record<Role, number> = { rare: 1 / 20, common: 1 / 2 };
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/130/${130_001 + i}.json`), 'utf8')));
/** Share of the games with someone alive where the program has more of the world than at the start; null if there are none. Dying out counts the same in both roles. */
const gains = (games: Look[][], role: Role, look: number) => {
  const some = games.map((g) => g[look]).filter(([copies, others]) => copies + others > 0);
  return some.length === 0 ? null : some.filter(([copies, others]) => copies / (copies + others) > START[role]).length / some.length;
};
const valid = rows.flatMap(({ first }) => (first && gains(first.light, 'rare', MAIN) !== null
  && HEALTH.every((h) => ROLES.every((role) => gains(first[h][role], role, MAIN) !== null)) ? [first] : []));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** How much better it does when rare than when common. */
const rarity = (f: First, h: Health) => gains(f[h].rare, 'rare', MAIN)! - gains(f[h].common, 'common', MAIN)!;
const games = (h: Health, role: Role) => LOOKS.map((ticks, look) => {
  const some = valid.flatMap((f) => f[h][role].map((g) => g[look])).filter(([copies, others]) => copies + others > 0);
  return {
    ticks, games: some.length, up: some.filter(([copies, others]) => copies / (copies + others) > START[role]).length,
    gone: some.filter(([copies]) => copies === 0).length, copies: median(some.map(([copies]) => copies)),
  };
});
const summary = {
  valid: valid.length,
  control: above(valid.map((f) => gains(f.light, 'rare', MAIN)! - 0.5)),
  main1: above(valid.map((f) => rarity(f, 'middle'))),
  main2: above(valid.map((f) => rarity(f, 'strong'))),
  main3: above(valid.map((f) => rarity(f, 'middle') - rarity(f, 'healthy'))),
  secondary: {
    healthy: above(valid.map((f) => rarity(f, 'healthy'))),
    strongHealthy: above(valid.map((f) => rarity(f, 'strong') - rarity(f, 'healthy'))),
    noProgram: rows.filter((r) => r.first === null).length,
    games: Object.fromEntries(HEALTH.map((h) => [h, Object.fromEntries(ROLES.map((role) => [role, games(h, role)]))])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
