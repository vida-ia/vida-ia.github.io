/** Preregistered analysis: needs seeds 127001 to 127300 of runs/127; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
/** One parent, mixing every birth, or one parent with parasites that kill nobody. */
const KINDS = ['one', 'mixed', 'harmless'] as const;
type Kind = (typeof KINDS)[number];
/** Ticks from the time of the parasites to the time of the programs, as in run.ts. */
const LAGS = [-5_000, -2_000, -1_000, -500, -250, 0, 250, 500, 1_000, 2_000, 5_000];
const [LONG_AGO, AGO, NOW, AHEAD] = [-5_000, -500, 0, 500].map((lag) => LAGS.indexOf(lag));
/** Mean chance of entering at each lag; deaths, or entries if they kill nobody. */
interface Life { lags: number[]; killed: number; parasites: number; living: number; length: number }
type Row = { seed: number; start: number } & Record<Kind, Life | null>;
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/127/${127_001 + i}.json`), 'utf8')));
/** Worlds where programs and parasites live to the end in the three kinds. */
const valid = rows.filter((r): r is Row & Record<Kind, Life> => KINDS.every((k) => r[k] !== null));
/** Differences that only rounding makes do not count. */
const above = (values: number[]) => {
  const decided = values.filter((v) => Math.abs(v) > 1e-9);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
/** Worlds where parasites enter the programs of one time more easily than those of another. */
const easier = (kind: Kind, a: number, b: number) => above(valid.map((r) => r[kind].lags[a] - r[kind].lags[b]));
/** Chance of entering the programs of now, for each of entering those of 500 ticks ago. */
const keepsUp = (life: Life) => life.lags[NOW] / life.lags[AGO];
const summary = {
  valid: valid.length,
  control: easier('harmless', NOW, LONG_AGO),
  main1: easier('one', AGO, NOW),
  main2: above(valid.map((r) => keepsUp(r.harmless) - keepsUp(r.one))),
  main3: above(valid.map((r) => r.one.lags[NOW] - r.mixed.lags[NOW])),
  secondary: {
    behindMixed: easier('mixed', AGO, NOW),
    behindHarmless: easier('harmless', AGO, NOW),
    forgets: easier('one', AGO, LONG_AGO),
    aheadIsHarder: easier('one', NOW, AHEAD),
    keepsUp: { one: median(valid.map((r) => keepsUp(r.one))), harmless: median(valid.map((r) => keepsUp(r.harmless))) },
    kinds: Object.fromEntries(KINDS.map((k) => [k, {
      perThousand: Object.fromEntries(LAGS.map((lag, i) => [`t${lag}`, median(valid.map((r) => r[k].lags[i] * 1_000))])),
      killed: median(valid.map((r) => r[k].killed)), parasites: median(valid.map((r) => r[k].parasites)), length: median(valid.map((r) => r[k].length)),
      lost: rows.filter((r) => r[k] === null).length,
    }])),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
