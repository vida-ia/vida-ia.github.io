/** Preregistered analysis: needs seeds 111001 to 111300 of runs/111; writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const POPULATIONS = ['start', 'none', 'parasites', 'blind'] as const;
const DUELS = ['control', 'none', 'parasites', 'blind', 'parasitesNone', 'parasitesBlind', 'parasitesSick'] as const;
type Each<T> = Record<(typeof POPULATIONS)[number], T>;
interface Row {
  seed: number; living: Each<number>; instructions: Each<number | null>; kinds: Each<number>;
  killed: { parasites: number; blind: number }; duels: Record<(typeof DUELS)[number], number | null>;
}
const rows = Array.from({ length: 300 }, (_, i): Row => JSON.parse(readFileSync(path(`../../runs/111/${111_001 + i}.json`), 'utf8')));
/** Worlds where every population is alive and no duel between them in a healthy world ends empty. */
const valid = rows.filter((r) => POPULATIONS.every((p) => r.living[p] > 0) && DUELS.every((d) => d === 'parasitesSick' || r.duels[d] !== null));
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  return { worlds: decided.length, wins, p: binomialP(wins, decided.length) };
};
const longer = (a: keyof Each<number>, b: keyof Each<number>) => above(valid.map((r) => r.instructions[a]! - r.instructions[b]!));
const summary = {
  valid: valid.length,
  control: above(valid.map((r) => r.duels.control! - 0.5)),
  main1: longer('parasites', 'blind'),
  main2: above(valid.map((r) => r.duels.parasitesBlind! - 0.5)),
  /** Contests in a world with parasites that did not end empty. */
  main3: above(valid.filter((r) => r.duels.parasitesSick !== null).map((r) => r.duels.parasitesSick! - 0.5)),
  secondary: {
    longer: { parasitesNone: longer('parasites', 'none'), parasitesStart: longer('parasites', 'start'), blindNone: longer('blind', 'none') },
    duels: Object.fromEntries(DUELS.map((d) => {
      const shares = valid.map((r) => r.duels[d]).filter((v): v is number => v !== null);
      return [d, { ...above(shares.map((v) => v - 0.5)), better: shares.filter((v) => v >= 0.75).length, worse: shares.filter((v) => v <= 0.25).length, empty: valid.length - shares.length }];
    })),
    medians: {
      living: Object.fromEntries(POPULATIONS.map((p) => [p, median(valid.map((r) => r.living[p]))])),
      instructions: Object.fromEntries(POPULATIONS.map((p) => [p, median(valid.map((r) => r.instructions[p]!))])),
      kinds: Object.fromEntries(POPULATIONS.map((p) => [p, median(valid.map((r) => r.kinds[p]))])),
      killed: { parasites: median(valid.map((r) => r.killed.parasites)), blind: median(valid.map((r) => r.killed.blind)) },
    },
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
