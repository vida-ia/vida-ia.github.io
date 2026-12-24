/** Preregistered analysis: reads the 40 worlds of runs/012 and writes results.json next to this file. */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const files = readdirSync(path('../../runs/012')).filter((name) => name.endsWith('.json')).sort();
if (files.length !== 40) throw new Error(`expected 40 worlds, found ${files.length}`);
const mean = (values: number[]) => values.reduce((a, b) => a + b) / values.length;

const worlds = files.map((name) => {
  const { world, inert, blind, guided }: { world: number; inert: number[]; blind: number[]; guided: number[] } =
    JSON.parse(readFileSync(path(`../../runs/012/${name}`), 'utf8'));
  return { world, inert: mean(inert), blind: mean(blind), guided: mean(guided), raw: { inert, blind, guided } };
});
function contrast(kind: 'blind' | 'guided') {
  const decided = worlds.filter((w) => w[kind] !== w.inert);
  const higher = decided.filter((w) => w[kind] > w.inert).length;
  return { higher, of: decided.length, p: binomialP(higher, decided.length) };
}
const describe = (kind: 'inert' | 'blind' | 'guided') =>
  ({ medianShare: median(worlds.map((w) => w[kind])), aboveHalf: worlds.filter((w) => w[kind] > 0.5).length });
const summary = {
  guided: contrast('guided'), blind: contrast('blind'),
  shares: { inert: describe('inert'), blind: describe('blind'), guided: describe('guided') },
};
console.log(JSON.stringify(summary));
for (const w of worlds) console.log(w.world, 'inert', w.inert.toFixed(3), 'blind', w.blind.toFixed(3), 'guided', w.guided.toFixed(3));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds }, null, 1)}\n`);
