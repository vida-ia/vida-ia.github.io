/** Preregistered analysis: needs seeds 172001 to 172300 of runs/172; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Tick at which it ended, hosts left and hosts killed. */
interface Game { end: number; hosts: number; killed: number }
/** Mixing habit and parasites, in the order of the games. */
const KINDS = ['never, local', 'nearest, local', 'anyone, local', 'anyone, far'];
const [NEVER, NEAR, ANY, FAR] = [0, 1, 2, 3];
interface Row { seed: number; games: Game[] | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/172/${172_001 + i}.json`), 'utf8')));
/** Every world with founders counts: dying out is what is measured. */
const valid = rows.flatMap(({ games }) => (games ? [games] : []));
const extinct = (games: Game[], kind: number) => games[kind].hosts === 0;
/** Worlds in which only one of two populations dies out, against a fair coin. */
const only = (more: number, less: number) => {
  const first = valid.filter((g) => extinct(g, more) && !extinct(g, less)).length;
  const second = valid.filter((g) => !extinct(g, more) && extinct(g, less)).length;
  return { first, second, p: binomialP(first, first + second) };
};
const summary = {
  valid: valid.length,
  /** With local parasites more populations die out mixing with the nearest one than with anyone. */
  main1: only(NEAR, ANY),
  /** Mixing with anyone, more die out with local parasites than with those that fall anywhere. */
  main2: only(ANY, FAR),
  /** With local parasites more die out without mixing than mixing with the nearest one. */
  main3: only(NEVER, NEAR),
  kinds: KINDS.map((kind, i) => {
    const ends = valid.filter((g) => extinct(g, i)).map((g) => g[i].end);
    return { kind, extinct: ends.length, medianEnd: ends.length > 0 ? median(ends) : null, killed: median(valid.map((g) => g[i].killed)) };
  }),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
