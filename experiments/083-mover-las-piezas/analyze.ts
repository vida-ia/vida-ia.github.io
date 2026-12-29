/** Preregistered analysis: needs seeds 83001 to 83120 of runs/083; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const VERSIONS = ['intact', 'moved', 'reordered', 'aligned', 'self', 'selfMoved', 'selfReordered'] as const;
type Version = (typeof VERSIONS)[number];
interface Arm {
  hybrids: number; programs: number[]; vital: number; length: number;
  fertile: Record<Version, number>; vitalKept: Record<Version, number>; unchanged: { moved: number; reordered: number };
}
interface Row { seed: number; arms: { alone: Arm | null; mixing: Arm | null } }
const rows = Array.from({ length: 120 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/083/${83_001 + i}.json`), 'utf8')));
/** At least three programs of one sister, and three of the other that could be rewritten in both ways. */
const valid = (name: 'alone' | 'mixing') => rows.flatMap((r) => {
  const arm = r.arms[name];
  return arm && arm.programs[0] >= 3 && arm.programs[2] >= 3 ? [arm] : [];
});
/** Worlds where the first version gives more fertile crossed children than the second, and the median gain. */
const versus = (arms: Arm[], a: Version, b: Version) => {
  const gains = arms.map((arm) => (arm.fertile[a] - arm.fertile[b]) / arm.hybrids);
  const decided = gains.filter((g) => g !== 0);
  const wins = decided.filter((g) => g > 0).length;
  const some = decided.length > 0;
  return {
    worlds: arms.length, decided: decided.length, wins, p: some ? binomialP(wins, decided.length) : 1,
    equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1, gain: median(gains),
  };
};
const [alone, mixing] = [valid('alone'), valid('mixing')];
const describe = (arms: Arm[]) => ({
  fertile: Object.fromEntries(VERSIONS.map((v) => [v, median(arms.map((a) => a.fertile[v] / a.hybrids))])),
  vitalKept: Object.fromEntries(VERSIONS.map((v) => [v, median(arms.map((a) => a.vitalKept[v]))])),
  unchangedMoved: median(arms.map((a) => a.unchanged.moved)),
  unchangedReordered: median(arms.map((a) => a.unchanged.reordered)),
  vital: median(arms.map((a) => a.vital)),
  length: median(arms.map((a) => a.length)),
});
const summary = {
  /** Sisters that understand each other: moving the vital instructions against reordering all the others. */
  main1: versus(mixing, 'reordered', 'moved'),
  /** Sisters with one parent: turned to match against as they are. */
  main2: versus(alone, 'aligned', 'intact'),
  secondary: {
    movedHarms: versus(mixing, 'intact', 'moved'),
    reorderedHarms: versus(mixing, 'intact', 'reordered'),
    self: versus(mixing, 'selfReordered', 'selfMoved'),
    alignedOnlyBroken: versus(alone.filter((a) => a.fertile.intact / a.hybrids < 0.8), 'aligned', 'intact'),
    alone: describe(alone),
    mixing: describe(mixing),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
