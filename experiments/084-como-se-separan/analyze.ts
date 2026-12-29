/** Preregistered analysis: needs seeds 84001 to 84100 of runs/084; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const VERSIONS = ['intact', 'lined', 'random'] as const;
type Version = (typeof VERSIONS)[number];
interface Row { seed: number; programs: number[]; drawn: number; crossed: number; fertile: Record<Version, number>; gaps: number | null; facing: { intact: number; lined: number } }
const rows = Array.from({ length: 100 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/084/${84_001 + i}-crossed.json`), 'utf8')));
/** At least three fertile programs in each sister, and half of the crosses possible in the three versions. */
const valid = rows.filter((r) => r.programs.every((n) => n >= 3) && r.crossed >= r.drawn / 2);
const share = (r: Row, v: Version) => r.fertile[v] / r.crossed;
const versus = (some: Row[], a: Version, b: Version) => {
  const gains = some.map((r) => (r.fertile[a] - r.fertile[b]) / r.crossed);
  const decided = gains.filter((g) => g !== 0);
  const wins = decided.filter((g) => g > 0).length;
  const any = decided.length > 0;
  return { worlds: some.length, decided: decided.length, wins, p: any ? binomialP(wins, decided.length) : 1, equivalence: any ? equivalenceP(wins, decided.length, 0.2) : 1, gain: some.length ? median(gains) : null };
};
const broken = valid.filter((r) => share(r, 'intact') < 0.8);
const summary = {
  valid: valid.length,
  /** Gaps where they line the instructions up, against the same gaps anywhere. */
  main1: versus(valid, 'lined', 'random'),
  /** Lined up against the programs as they are. */
  main2: versus(valid, 'lined', 'intact'),
  secondary: {
    randomAgainstIntact: versus(valid, 'random', 'intact'),
    brokenOnly: versus(broken, 'lined', 'intact'),
    /** Share of the lost fertility that comes back, over all the broken worlds. */
    repaired: 1 - broken.reduce((sum, r) => sum + 1 - share(r, 'lined'), 0) / broken.reduce((sum, r) => sum + 1 - share(r, 'intact'), 0),
    fertile: Object.fromEntries(VERSIONS.map((v) => [v, median(valid.map((r) => share(r, v)))])),
    facing: { intact: median(valid.map((r) => r.facing.intact)), lined: median(valid.map((r) => r.facing.lined)) },
    linedAbove90: valid.filter((r) => r.facing.lined >= 0.9).length,
    gaps: median(valid.map((r) => r.gaps!)),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
