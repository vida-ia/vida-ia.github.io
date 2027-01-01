/** Preregistered analysis: needs seeds 174001 to 174300 of runs/174; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, signFlipP } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** Tick at which it ended, hosts left and hosts killed. */
interface Game { end: number; hosts: number; killed: number }
/** Where the young of the hosts are born, with parasites or free of them, in the order of the games. */
const KINDS = ['beside', 'anywhere', 'beside, free', 'anywhere, free'];
const [BESIDE, ANYWHERE, BESIDE_FREE, ANYWHERE_FREE] = [0, 1, 2, 3];
const ROUNDS = 20_000;
interface Row { seed: number; games: Game[] | null }
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/174/${174_001 + i}.json`), 'utf8')));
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
/** How many times more hosts die, where both populations are alive at the end, averaged as powers of two. */
const times = (more: number, less: number, seed: number) => {
  const values = valid.filter((g) => !extinct(g, more) && !extinct(g, less)).map((g) => Math.log2((1 + g[more].killed) / (1 + g[less].killed)));
  const rng = new Rng(seed);
  const drawn = Array.from({ length: ROUNDS }, () => mean(values.map(() => values[rng.below(values.length)]))).sort((a, b) => a - b);
  return { worlds: values.length, times: 2 ** mean(values), from: 2 ** drawn[Math.floor(ROUNDS * 0.025)], to: 2 ** drawn[Math.ceil(ROUNDS * 0.975) - 1], p: signFlipP(values, ROUNDS, rng), more: values.filter((v) => v > 1e-9).length };
};
const summary = {
  valid: valid.length,
  /** As in experiment 173, local parasites wipe out more populations than die out without parasites. */
  control: only(BESIDE, BESIDE_FREE),
  /** Fewer die out if the young of the hosts are born anywhere. */
  main1: only(BESIDE, ANYWHERE),
  /** But where both populations stay alive, more hosts die. */
  main2: times(ANYWHERE, BESIDE, 1),
  /** No prediction: whether being born anywhere does any harm without parasites. */
  free: only(ANYWHERE_FREE, BESIDE_FREE),
  kinds: KINDS.map((kind, i) => {
    const ends = valid.filter((g) => extinct(g, i)).map((g) => g[i].end);
    const left = valid.filter((g) => !extinct(g, i));
    return { kind, extinct: ends.length, medianEnd: ends.length > 0 ? median(ends) : null, hostsIfAlive: median(left.map((g) => g[i].hosts)), killedIfAlive: median(left.map((g) => g[i].killed)) };
  }),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
