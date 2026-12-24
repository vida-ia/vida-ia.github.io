/** Preregistered analysis: needs seeds 41001 to 41180 of runs/042; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Zone { living: number; fromWest: number }
interface Row { seed: number; half: number; end: number; history: { tick: number; zones: [Zone, Zone] }[] }
const rows: Row[] = Array.from({ length: 180 }, (_, i) => JSON.parse(readFileSync(path(`../../runs/042/${41_001 + i}.json`), 'utf8')));
/** Share of everybody alive that descends from the west. */
const west = ({ zones: [a, b] }: Row['history'][number]) => (a.fromWest + b.fromWest) / (a.living + b.living);
const winner = (moment: Row['history'][number]) => (west(moment) >= 0.9 ? 'crumbs' : west(moment) <= 0.1 ? 'feasts' : null);
const describe = (group: Row[]) => {
  const last = group.map((r) => winner(r.history.at(-1)!));
  const times = group.filter((r) => winner(r.history.at(-1)!))
    .map((r) => r.history.find((h) => winner(h) === winner(r.history.at(-1)!))!.tick - 100_000);
  return {
    worlds: group.length, replaced: last.filter(Boolean).length,
    crumbs: last.filter((w) => w === 'crumbs').length, feasts: last.filter((w) => w === 'feasts').length,
    medianTicks: times.length ? median(times) : null,
  };
};
const split = rows.filter((r) => r.half >= 0.3);
const [lost, kept] = [describe(split.filter((r) => r.end < 0.3)), describe(split.filter((r) => r.end >= 0.3))];
const [crumbs, feasts] = [lost.crumbs + kept.crumbs, lost.feasts + kept.feasts];
const summary = {
  lost, kept, neverSplit: describe(rows.filter((r) => r.half < 0.3)),
  lostAgainstKept: fisherP(lost.replaced, lost.worlds, kept.replaced, kept.worlds),
  side: { crumbs, feasts, p: binomialP(crumbs, crumbs + feasts) },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
