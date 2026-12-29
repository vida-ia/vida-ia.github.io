/** Preregistered analysis: needs seeds 86001 to 86120 of runs/086; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Group { living: number; copies: number | null; sterile: number | null; old: number | null }
interface Start { plain: Group; placed: Group; mixed: number | null }
interface Row { seed: number; old: number; improved: boolean; starts: { rare: Start; common: Start } | null }
const rows = Array.from({ length: 120 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/086/${86_001 + i}.json`), 'utf8')));
const STARTS = ['rare', 'common'] as const;
/** The improvement exists, and with one parent it takes over from both starts. */
const valid = rows.flatMap((r) => (r.starts && STARTS.every((s) => (r.starts![s].plain.old ?? 0) >= 0.9 && r.starts![s].mixed !== null) ? [{ seed: r.seed, ...r.starts }] : []));
const undone = (s: Start) => s.mixed! <= 0.25;
const gained = (s: Start) => s.mixed! >= 0.75;
const versus = (wins: number, losses: number) => ({ wins, losses, p: wins + losses ? binomialP(wins, wins + losses) : 1 });
const count = (test: (r: (typeof valid)[number]) => boolean) => valid.filter(test).length;
const lost = valid.filter((r) => undone(r.rare));
const summary = {
  valid: valid.length,
  found: rows.filter((r) => r.improved).length,
  /** Rare start: worlds where mixing ends much worse than one parent, against those where it ends much better. */
  main1: { ...versus(count((r) => undone(r.rare)), count((r) => gained(r.rare))), share: count((r) => undone(r.rare)) / valid.length },
  /** Undone only when rare, against undone only when common. */
  main2: versus(count((r) => undone(r.rare) && !undone(r.common)), count((r) => undone(r.common) && !undone(r.rare))),
  secondary: Object.fromEntries(STARTS.map((s) => [s, {
    undone: count((r) => undone(r[s])), gained: count((r) => gained(r[s])), equal: count((r) => r[s].mixed === 0.5),
    worse: count((r) => r[s].mixed! < 0.5), better: count((r) => r[s].mixed! > 0.5),
    exactCopies: median(valid.map((r) => r[s].placed.copies!)),
  }])),
  /** Where the improvement was undone, what is left against the old population. */
  lostAgainstOld: lost.length ? { median: median(lost.map((r) => r.rare.placed.old!)), stillBetter: lost.filter((r) => r.rare.placed.old! >= 0.9).length } : null,
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
