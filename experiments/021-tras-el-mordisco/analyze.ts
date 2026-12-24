/** Preregistered analysis: needs the 80 populations of runs/021 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const ARMS = ['off', 'thief5', 'bite5', 'bite15'] as const;
type Arm = typeof ARMS[number];
type Viable = { population: number; viable: true } & Record<Arm, { avoiders: number; others: number }[]>;

const all: (Viable | { population: number; viable: false })[] = Array.from({ length: 80 }, (_, i) =>
  JSON.parse(readFileSync(path(`../../runs/021/${17001 + i}.json`), 'utf8')));
const viable = all.filter((p): p is Viable => p.viable);

const left = (p: Viable, arm: Arm) => p[arm].reduce((s, t) => s + t.avoiders + t.others, 0);
/** Share of avoiders among the residents left, or null if there are none. */
function share(p: Viable, arm: Arm): number | null {
  const total = left(p, arm);
  return total === 0 ? null : p[arm].reduce((s, t) => s + t.avoiders, 0) / total;
}
function contrast(a: Arm, b: Arm) {
  const list = viable.flatMap((p) => {
    const [x, y] = [share(p, a), share(p, b)];
    return x === null || y === null ? [] : [{ x, y }];
  });
  const decided = list.filter(({ x, y }) => x !== y);
  const higher = decided.filter(({ x, y }) => x > y).length;
  return {
    populations: list.length, higher, of: decided.length, p: binomialP(higher, decided.length),
    medians: [median(list.map(({ x }) => x)), median(list.map(({ y }) => y))],
  };
}
const summary = {
  viable: viable.length,
  bite5OverOff: contrast('bite5', 'off'), thief5OverBite5: contrast('thief5', 'bite5'),
  bite15OverOff: contrast('bite15', 'off'), thief5OverOff: contrast('thief5', 'off'),
  residentsLeft: Object.fromEntries(ARMS.map((arm) => [arm, median(viable.map((p) => left(p, arm)))])),
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, populations: all })}\n`);
