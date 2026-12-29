/** Preregistered analysis: needs seeds 89001 to 89120 of runs/089; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['plain', 'blind', 'choosy'] as const;
const STARTS = ['rare', 'common'] as const;
type Arm = (typeof ARMS)[number];
type Start = (typeof STARTS)[number];
interface Row { seed: number; past: number; shares: Record<Start, Record<Arm, (number | null)[][] | null>> }
const rows = Array.from({ length: 120 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/089/${89_001 + i}.json`), 'utf8')));
/** Nobody died out in any release. */
const valid = rows.filter((r) => STARTS.every((s) => ARMS.every((a) => r.shares[s][a]?.every((looks) => looks.every((v) => v !== null)))));
/** Mean share of the mark over the releases of a world, at the last look by default. */
const share = (r: Row, s: Start, a: Arm, look = 2) => r.shares[s][a]!.reduce((sum, looks) => sum + looks[look]!, 0) / r.shares[s][a]!.length;
/** Worlds where the mark is less common in the first arm than in the second. */
const fewer = (s: Start, a: Arm, b: Arm) => {
  const gaps = valid.map((r) => share(r, s, b) - share(r, s, a)).filter((g) => g !== 0);
  const wins = gaps.filter((g) => g > 0).length;
  return { worlds: gaps.length, wins, p: binomialP(wins, gaps.length), equivalence: equivalenceP(wins, gaps.length, 0.2) };
};
const summary = {
  valid: valid.length,
  main1: { ...fewer('rare', 'choosy', 'blind'), left: median(valid.map((r) => share(r, 'rare', 'choosy'))) / median(valid.map((r) => share(r, 'rare', 'blind'))) },
  main2: fewer('common', 'choosy', 'blind'),
  secondary: {
    rareChoosyPlain: fewer('rare', 'choosy', 'plain'),
    rareBlindPlain: fewer('rare', 'blind', 'plain'),
    shares: Object.fromEntries(STARTS.map((s) => [s, Object.fromEntries(ARMS.map((a) => [a, [0, 1, 2].map((k) => median(valid.map((r) => share(r, s, a, k))))]))])),
    /** Releases where nobody carries the mark at the end. */
    gone: Object.fromEntries(ARMS.map((a) => [a, valid.reduce((sum, r) => sum + r.shares.rare[a]!.filter((looks) => looks[2] === 0).length, 0) / (valid.length * 8)])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
