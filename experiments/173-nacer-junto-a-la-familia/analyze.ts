/** Preregistered analysis: needs seeds 173001 to 173300 of runs/173; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Tick at which it ended, hosts left and hosts killed. */
interface Game { end: number; hosts: number; killed: number }
/** Parasites, in the order of the games. */
const KINDS = ['local', 'local, young born anywhere', 'anywhere'];
const [LOCAL, SCATTERED, FAR] = [0, 1, 2];
const ROUNDS = 20_000;
/** Shares of extinct populations are taken as the same if they differ by less than this. */
const MARGIN = 0.05;
interface Row { seed: number; games: Game[] | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/173/${173_001 + i}.json`), 'utf8')));
/** Every world with founders counts: dying out is what is measured. */
const valid = rows.flatMap(({ games }) => (games ? [games] : []));
const extinct = (games: Game[], kind: number) => games[kind].hosts === 0;
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
/** Worlds in which only one of two populations dies out, against a fair coin. */
const only = (more: number, less: number) => {
  const first = valid.filter((g) => extinct(g, more) && !extinct(g, less)).length;
  const second = valid.filter((g) => !extinct(g, more) && extinct(g, less)).length;
  return { first, second, p: binomialP(first, first + second) };
};
/** Difference between the shares of extinct populations and its 95 % interval from drawing worlds again. */
const difference = (more: number, less: number, seed: number) => {
  const values = valid.map((g) => Number(extinct(g, more)) - Number(extinct(g, less)));
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  const [from, to] = [drawn[Math.floor(ROUNDS * 0.025)], drawn[Math.ceil(ROUNDS * 0.975) - 1]];
  return { mean: mean(values), from, to, within: from > -MARGIN && to < MARGIN };
};
const summary = {
  valid: valid.length,
  /** As in experiment 172, here without mixing: more die out with local parasites than with those that fall anywhere. */
  control: only(LOCAL, FAR),
  /** More die out if the young of local parasites are born where the host died than if they are born anywhere. */
  main1: only(LOCAL, SCATTERED),
  /** Born anywhere, they are about as dangerous as those that fall anywhere: the whole interval is within the margin. */
  main2: { ...difference(SCATTERED, FAR, 1), ...only(SCATTERED, FAR) },
  kinds: KINDS.map((kind, i) => {
    const ends = valid.filter((g) => extinct(g, i)).map((g) => g[i].end);
    const left = valid.filter((g) => !extinct(g, i));
    return { kind, extinct: ends.length, medianEnd: ends.length > 0 ? median(ends) : null, killedIfAlive: left.length > 0 ? median(left.map((g) => g[i].killed)) : null };
  }),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
