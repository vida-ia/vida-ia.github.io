/** Preregistered analysis: needs the 140 pairs of runs/023 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, fisherP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
type Side = { sampled: number; measured: number; saved: number; calm: number };
const REACTS = 0.2;
const pairs: { pair: number; theft: Side; harmless: Side }[] = Array.from({ length: 140 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/023/${17001 + i}.json`), 'utf8')));
if (pairs.some((p) => p.theft.measured === 0 || p.harmless.measured === 0)) throw new Error('a population could not be measured');

const describe = (side: 'theft' | 'harmless') => ({
  reacting: pairs.filter((p) => p[side].saved >= REACTS).map((p) => p.pair),
  medianSaved: median(pairs.map((p) => p[side].saved)), highest: Math.max(...pairs.map((p) => p[side].saved)),
  medianCalm: median(pairs.map((p) => p[side].calm)), leastMeasured: Math.min(...pairs.map((p) => p[side].measured)),
});
const [theft, harmless] = [describe('theft'), describe('harmless')];
const decided = pairs.filter((p) => p.theft.saved !== p.harmless.saved);
const higher = decided.filter((p) => p.theft.saved > p.harmless.saved).length;
const summary = {
  theft, harmless,
  fisher: fisherP(theft.reacting.length, 140, harmless.reacting.length, 140),
  pairs: { higher, of: decided.length, p: binomialP(higher, decided.length) },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, pairs })}\n`);
