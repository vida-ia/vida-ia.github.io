/** Preregistered analysis: needs seeds 119001 to 119300 of runs/119; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const KINDS = ['early', 'late', 'held', 'marked'] as const;
type Kind = (typeof KINDS)[number];
/** Looks when the habit can first appear and 2,000, 5,000 and 10,000 ticks later. */
interface Contest { looks: { mixers: number; living: number; length: number | null }[]; killed: number }
interface Row { seed: number; start: number; contests: Record<Kind, Contest>[] | null }
const LAST = 3;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/119/${119_001 + i}.json`), 'utf8')));
const alive = (c: Contest) => (c.looks[LAST]?.living ?? 0) > 0;
/** Worlds where no game ends empty. */
const valid = rows.flatMap((r) => (r.contests && r.contests.every((c) => KINDS.every((k) => alive(c[k]))) ? [r.contests] : []));
const share = (c: Contest) => c.looks[LAST].mixers / c.looks[LAST].living;
const majorities = (contests: Record<Kind, Contest>[], kind: Kind) => contests.filter((c) => share(c[kind]) > 0.5).length;
/** Worlds where the habit ends as the majority in more games of the first kind than of the second. */
const more = (a: Kind, b: Kind) => {
  const decided = valid.map((c) => majorities(c, a) - majorities(c, b)).filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const summary = {
  valid: valid.length,
  control: more('early', 'marked'),
  main1: more('early', 'late'),
  main2: more('held', 'late'),
  secondary: {
    earlyHeld: more('early', 'held'),
    lateMarked: more('late', 'marked'),
    kinds: Object.fromEntries(KINDS.map((kind) => {
      const games = valid.flatMap((contests) => contests.map((c) => c[kind]));
      return [kind, {
        games: games.length, majority: games.filter((c) => share(c) > 0.5).length, share: median(games.map(share)),
        length: games[0].looks.map((_, i) => median(games.map((c) => c.looks[i].length!))), killed: median(games.map((c) => c.killed)),
      }];
    })),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
