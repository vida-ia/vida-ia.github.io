/** Preregistered analysis: needs seeds 124001 to 124300 of runs/124; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Look { living: number; length: number; reach: number; killed: number; parasites: number }
type Name = 'paid' | 'free';
/** Looks at the start and every 5,000 ticks; fewer if the population died out. */
type Row = { seed: number; start: number } & Record<Name, Look[] | null>;
/** Looks at 10,000 and at 50,000 ticks. */
const EARLY = 2;
const LAST = 10;
/** Programs stay as long as they were if their mean length changes by less than this many instructions. */
const SAME = 3;
/** Longest program that this world allows. */
const MOST = 256;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/124/${124_001 + i}.json`), 'utf8')));
const alive = (r: Row, name: Name) => r[name]?.length === LAST + 1;
const valid = rows.filter((r) => alive(r, 'paid') && alive(r, 'free'));
const at = (r: Row, name: Name, look: number) => r[name]![look].length;
const soon = (r: Row, name: Name) => at(r, name, EARLY) - at(r, name, 0);
const later = (r: Row, name: Name) => at(r, name, LAST) - at(r, name, EARLY);
/** Differences that only rounding makes do not count. */
const above = (of: (r: Row) => number) => {
  const decided = valid.map(of).filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const stay = (name: Name) => valid.filter((r) => Math.abs(later(r, name)) < SAME).length;
const looks = Array.from({ length: LAST + 1 }, (_, i) => i);
const kind = (name: Name) => ({
  stay: stay(name),
  growLater: valid.filter((r) => later(r, name) >= SAME).length,
  shrinkLater: valid.filter((r) => later(r, name) <= -SAME).length,
  soonOverLater: above((r) => soon(r, name) - later(r, name)),
  nearMost: valid.filter((r) => at(r, name, LAST) > MOST - 6).length,
  extinct: rows.length - rows.filter((r) => alive(r, name)).length,
  length: looks.map((i) => median(valid.map((r) => at(r, name, i)))),
  reach: looks.map((i) => median(valid.map((r) => r[name]![i].reach))),
  killed: looks.slice(1).map((i) => median(valid.map((r) => r[name]![i].killed - r[name]![i - 1].killed))),
});
const summary = {
  valid: valid.length,
  control: above((r) => soon(r, 'paid')),
  main1: { worlds: valid.length, wins: stay('paid'), p: binomialP(stay('paid'), valid.length) },
  main2: above((r) => later(r, 'free') - later(r, 'paid')),
  secondary: { longerFree: above((r) => at(r, 'free', LAST) - at(r, 'paid', LAST)), paid: kind('paid'), free: kind('free') },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
