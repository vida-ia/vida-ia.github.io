/** Preregistered analysis: reads runs/005 and writes results.json next to this file. */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

interface Access { attack: number[]; nop: number[] }
interface Result { seed: number; young: Access; old: Access; thieves: { armed: number; disarmed: number } }

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const worlds: Result[] = readdirSync(path('../../runs/005')).filter((f) => f.endsWith('.json')).sort()
  .map((file) => JSON.parse(readFileSync(path(`../../runs/005/${file}`), 'utf8')));
if (worlds.length !== 36) throw new Error(`expected 36 worlds, found ${worlds.length}`);

const mean = (values: number[]) => values.reduce((a, b) => a + b) / values.length;
const sign = (pairs: [number, number][]) => {
  const wins = pairs.filter(([x, y]) => x > y).length;
  const decided = pairs.filter(([x, y]) => x !== y).length;
  return { wins, decided, p: binomialP(wins, decided) };
};
const advantage = ({ attack, nop }: Access) => mean(attack) - mean(nop);
const describe = (age: 'young' | 'old') => ({
  meanAttack: mean(worlds.map((w) => mean(w[age].attack))), meanNop: mean(worlds.map((w) => mean(w[age].nop))),
  medianAdvantage: median(worlds.map((w) => advantage(w[age]))),
  attackBeatsNop: sign(worlds.map((w) => [mean(w[age].attack), mean(w[age].nop)])),
  takeoffs: { attack: worlds.flatMap((w) => w[age].attack).filter((s) => s > 0.5).length,
    nop: worlds.flatMap((w) => w[age].nop).filter((s) => s > 0.5).length, of: worlds.length * 4 },
});
const summary = {
  'A: advantage larger when young': sign(worlds.map((w) => [advantage(w.young), advantage(w.old)])),
  'B: armed 2030 beats disarmed in old worlds': {
    ...sign(worlds.map((w) => [w.thieves.armed, w.thieves.disarmed])),
    medianArmed: median(worlds.map((w) => w.thieves.armed)), medianDisarmed: median(worlds.map((w) => w.thieves.disarmed)),
  },
  descriptive: { young: describe('young'), old: describe('old') },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, worlds }, null, 1)}\n`);
