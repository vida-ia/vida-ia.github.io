/** Preregistered analysis: needs seeds 153001 to 153300 of runs/153; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; share is the average of the living that mix during it. */
interface Look { share: number | null; mixers: number; length: number | null; hosts: number; parasites: number; brood: number; killed: number }
interface Row { seed: number; looks: Look[] | null }
const STRETCH = 8_000;
/** The stretch that the experiments before this one looked at, and the last. */
const [BEFORE, LAST] = [2, 8];
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/153/${153_001 + i}.json`), 'utf8')));
/** Without hosts in the last stretch nobody could win it. */
const valid = rows.flatMap(({ looks }) => (looks && looks[LAST].share !== null && looks[BEFORE].share !== null ? [looks] : []));
/** Mixing has the majority. */
const taken = (looks: Look[], at: number) => (looks[at].share ?? 0) > 0.5;
const versus = (wins: number, losses: number) => ({ worlds: wins + losses, wins, p: binomialP(wins, wins + losses) });
const count = (test: (looks: Look[]) => boolean) => valid.filter(test).length;
const worse = valid.map((looks) => looks[LAST].brood - looks[BEFORE].brood).filter((v) => Math.abs(v) > 1e-9);
const summary = {
  valid: valid.length,
  /** Parasites go on leaving more young. */
  control: versus(worse.filter((v) => v > 0).length, worse.filter((v) => v < 0).length),
  /** Of the worlds that mixing had taken by then, those that it still has at the end. */
  main1: versus(count((l) => taken(l, BEFORE) && taken(l, LAST)), count((l) => taken(l, BEFORE) && !taken(l, LAST))),
  /** Of the worlds that change, those that mixing wins. */
  main2: versus(count((l) => !taken(l, BEFORE) && taken(l, LAST)), count((l) => taken(l, BEFORE) && !taken(l, LAST))),
  /** At the end, worlds without a majority of those that mix. */
  main3: versus(count((l) => !taken(l, LAST)), count((l) => taken(l, LAST))),
  secondary: {
    stretches: Array.from({ length: LAST + 1 }, (_, at) => ({
      ticks: (at + 1) * STRETCH, taken: count((l) => taken(l, at)),
      gained: at === 0 ? null : count((l) => !taken(l, at - 1) && taken(l, at)), lost: at === 0 ? null : count((l) => taken(l, at - 1) && !taken(l, at)),
      ...Object.fromEntries((['share', 'hosts', 'parasites', 'brood', 'killed'] as const).map((m) => [m, median(valid.map((l) => l[at][m] ?? 0))])),
    })),
    /** Worlds that mixing had at some stretch. */
    ever: count((l) => l.some((_, at) => taken(l, at))),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
