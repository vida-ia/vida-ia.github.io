/** Usage: sisters.ts SEED. Exploratory, after the results: how much of their programs two sisters still share, and how many hybrids breed. */
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../../src/io/files.ts';
import { pickGenomes } from '../../src/sim/compete.ts';
import type { Genome } from '../../src/sim/genome.ts';
import { Rng } from '../../src/sim/rng.ts';
import { World } from '../../src/sim/world.ts';
import { mix } from '../../src/sim/mixing.ts';
import { canBreed } from '../058-parejas-al-azar/fertility.ts';
import { scatter, stockedWorld } from '../stocked.ts';

const seed = Number(process.argv[2]);
const base = loadConfig(fileURLToPath(new URL('../baseline.json', import.meta.url)));
const run = (w: World, ticks: number, s: number, calm = 0) => { const l = new Rng(s); while (w.tick < ticks) { w.step(); if (w.tick > calm) w.clear(() => l.chance(0.01)); } return w.organisms().map((o) => o.genome.slice()); };
const past = run(stockedWorld(base, seed), 25_000, seed + 1_000_000, 5_000);
const sister = (s: number) => { const c = { ...base, founders: 1200 }; const g = [0, 1].map((i) => pickGenomes(past, 600, new Rng(s + 500_000 * i))); const w = new World(c, s, []); scatter(w, c, (f: number) => g[f % 2][f >> 1]); return run(w, 50_000, s + 1_000_000); };
const [a, b] = [sister((seed * 10 + 1) * 10), sister((seed * 10 + 2) * 10)];
const ops = (g: Uint8Array) => Array.from({ length: g.length / 3 }, (_, k) => g[k * 3] % 16);
const exact = (g: Uint8Array) => Array.from({ length: g.length / 3 }, (_, k) => (g[k * 3] % 16) * 65536 + (g[k * 3 + 1] % 8) * 256 + g[k * 3 + 2]);
const lcs = (x: number[], y: number[]) => { let p = new Array(y.length + 1).fill(0); for (const v of x) { const q = [0]; y.forEach((u, j) => q.push(u === v ? p[j] + 1 : Math.max(p[j + 1], q[j]))); p = q; } return p[y.length]; };
const rng = new Rng(seed);
const shuffled = (v: number[]) => { const o = v.slice(); for (let k = o.length - 1; k > 0; k--) { const j = rng.below(k + 1); [o[k], o[j]] = [o[j], o[k]]; } return o; };
const N = 200;
const look = (x: Genome[], y: Genome[]) => {
  const sum = { exact: 0, kind: 0, kindShuffled: 0, fertile: 0 };
  const [gx, gy] = [x, y].map((z) => pickGenomes(z, 100, rng).filter((g) => canBreed(g, base)));
  for (let k = 0; k < N; k++) {
    const p = gx[rng.below(gx.length)], q = gy[rng.below(gy.length)], m = Math.min(p.length, q.length) / 3;
    sum.exact += lcs(exact(p), exact(q)) / m / N; sum.kind += lcs(ops(p), ops(q)) / m / N; sum.kindShuffled += lcs(ops(p), shuffled(ops(q))) / m / N;
    if (canBreed(mix(p, q, rng), base)) sum.fertile += 1 / N;
  }
  return sum;
};
const result = { seed, within: look(a, a), between: look(a, b) };
console.log(JSON.stringify(result, (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)));
