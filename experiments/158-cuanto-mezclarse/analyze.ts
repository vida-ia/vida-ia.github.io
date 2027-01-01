/** Preregistered analysis: needs seeds 158001 to 158150 of runs/158; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, median, spearman } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; dose is the average share of births that the living mix during it, and each how many living have each dose, from none to all in tenths. */
interface Look { dose: number | null; each: number[]; length: number | null; hosts: number; parasites: number; killed: number }
/** With parasites that always leave twenty young, or without any. */
const KINDS = ['parasites', 'none'] as const;
type Kind = (typeof KINDS)[number];
type Games = Record<Kind, Look[]>;
interface Row { seed: number; games: Games | null }
const STRETCH = 8_000;
const ROUNDS = 20_000;
/** The first stretch, the last, and how many of the last count as the end. */
const [FIRST, LAST, ENDING] = [0, 8, 3];
const rows = Array.from({ length: 150 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/158/${158_001 + i}.json`), 'utf8')));
/** Without hosts there is nothing to measure. */
const valid = rows.flatMap(({ games }) => (games && KINDS.every((kind) => games[kind].every((look) => look.dose !== null)) ? [games] : []));
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const ending = (looks: Look[]) => mean(Array.from({ length: ENDING }, (_, i) => looks[LAST - i].dose ?? 0));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** How alike two measures order the worlds, with its two-sided p-value from pairing worlds at random. */
const alike = (a: number[], b: number[], seed: number) => {
  const rng = new Rng(seed);
  const rho = spearman(a, b);
  const pool = [...b];
  let extreme = 0;
  for (let round = 0; round < ROUNDS; round++) {
    for (let i = pool.length - 1; i > 0; i--) {
      const k = rng.below(i + 1);
      [pool[i], pool[k]] = [pool[k], pool[i]];
    }
    if (Math.abs(spearman(a, pool)) >= Math.abs(rho) - 1e-12) extreme++;
  }
  return { rho, p: (extreme + 1) / (ROUNDS + 1) };
};
const quarter = (values: number[], share: number) => [...values].sort((a, b) => a - b)[Math.floor(values.length * share)];
const ends = (kind: Kind) => valid.map((g) => ending(g[kind]));
const summary = {
  valid: valid.length,
  /** Without parasites mixing pays nothing, so that the dose falls under the half at which it starts. */
  control: above(ends('none').map((dose) => 0.5 - dose)),
  /** The dose at the end is greater with parasites. */
  main1: above(valid.map((g) => ending(g.parasites) - ending(g.none))),
  /** With parasites it is under half of the births. */
  main2: above(ends('parasites').map((dose) => 0.5 - dose)),
  /** With parasites, the longer the programs the smaller the dose. */
  main3: alike(valid.map((g) => g.parasites[FIRST].length ?? 0), ends('parasites'), 1),
  secondary: Object.fromEntries(KINDS.map((kind) => [kind, {
    /** Average, median and middle half of the worlds at the end. */
    end: { mean: mean(ends(kind)), median: median(ends(kind)), from: quarter(ends(kind), 0.25), to: quarter(ends(kind), 0.75) },
    /** Worlds at the end by tenths of dose. */
    spread: ends(kind).reduce((all, dose) => { all[Math.min(9, Math.floor(dose * 10))]++; return all; }, Array<number>(10).fill(0)),
    /** Share of the living with each dose at the end, all worlds together. */
    each: Array.from({ length: 11 }, (_, dose) => mean(valid.map((g) => g[kind][LAST].each[dose] / g[kind][LAST].hosts))),
    stretches: Array.from({ length: LAST + 1 }, (_, at) => ({
      ticks: (at + 1) * STRETCH, dose: mean(valid.map((g) => g[kind][at].dose ?? 0)),
      ...Object.fromEntries((['hosts', 'parasites', 'killed'] as const).map((m) => [m, median(valid.map((g) => g[kind][at][m]))])),
    })),
  }])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
