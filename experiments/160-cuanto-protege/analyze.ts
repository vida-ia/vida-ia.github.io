/** Preregistered analysis: needs seeds 160001 to 160120 of runs/160; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** At the end of each stretch of 8,000 ticks; births and killed count from the beginning. */
interface Look { length: number | null; hosts: number; births: number; parasites: number; killed: number }
/** Births that everyone mixes, in tenths, in the order of the games. */
const DOSES = [0, 1, 3, 10];
const [NEVER, ONE, THREE, ALL] = [0, 1, 2, 3];
interface Row { seed: number; games: Look[][] | null }
const LAST = 2;
const rows = Array.from({ length: 120 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/160/${160_001 + i}.json`), 'utf8')));
/** A population that dies out stops losing hosts, which would look like protection. */
const valid = rows.flatMap(({ games }) => (games && games.every((looks) => looks[LAST].hosts > 0) ? [games] : []));
const killed = (games: Look[][], dose: number) => games[dose][LAST].killed;
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const summary = {
  valid: valid.length,
  /** Parasites are about: where nobody mixes they kill more than all that fit in the world at once. */
  control: above(valid.map((g) => killed(g, NEVER) - 1_200)),
  /** Mixing one birth in ten, parasites kill less than if nobody mixes. */
  main1: above(valid.map((g) => killed(g, NEVER) - killed(g, ONE))),
  /** The first tenth spares more deaths than the nine that follow together. */
  main2: above(valid.map((g) => killed(g, NEVER) - killed(g, ONE) - (killed(g, ONE) - killed(g, ALL)))),
  /** Mixing all births still spares deaths over mixing three in ten. */
  main3: above(valid.map((g) => killed(g, THREE) - killed(g, ALL))),
  /** No prediction. */
  three: above(valid.map((g) => killed(g, ONE) - killed(g, THREE))),
  /** Part of the deaths of never mixing that each dose leaves, in the median world. */
  left: DOSES.map((_, dose) => median(valid.map((g) => killed(g, dose) / killed(g, NEVER)))),
  extinct: DOSES.map((_, dose) => rows.filter(({ games }) => games && games[dose][LAST].hosts === 0).length),
  doses: DOSES.map((dose, i) => ({ dose, ...Object.fromEntries((['hosts', 'births', 'parasites', 'killed'] as const).map((m) => [m, valid[0][0].map((_, at) => median(valid.map((g) => g[i][at][m])))])) })),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
