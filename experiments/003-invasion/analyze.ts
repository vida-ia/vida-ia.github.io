/** Preregistered analysis: reads runs/003 and writes results.json next to this file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rng } from '../../src/sim/rng.ts';
import { binomialP, bootstrapInterval, median, permutationP, superiority } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const rows = (job: string): { resident: string; seed: number; share: number }[] =>
  JSON.parse(readFileSync(path(`../../runs/003/${job}.json`), 'utf8')).rows;
const describe = (shares: number[]) => ({
  median: median(shares), mean: shares.reduce((a, b) => a + b) / shares.length,
  lost: shares.filter((s) => s === 0).length, fixed: shares.filter((s) => s === 1).length,
});

const results = ['2011', '2030', '2038'].map((thief) => {
  const shares = (condition: string) => rows(`A-${thief}-${condition}`).map((r) => r.share);
  const neutral = shares('neutral');
  const against = (condition: string) => {
    const mine = shares(condition);
    return {
      ...describe(mine),
      superiority: superiority(mine, neutral),
      interval95: bootstrapInterval(mine, neutral, 10_000, new Rng(1)),
      p: permutationP(mine, neutral, 100_000, new Rng(1)),
    };
  };
  const byResident = (condition: string) => {
    const groups = Map.groupBy(rows(`B-${thief}-${condition}`), (r) => r.resident);
    return new Map([...groups].map(([resident, g]) => [resident, g.reduce((sum, r) => sum + r.share, 0) / g.length]));
  };
  const armed = byResident('armed');
  const disarmed = byResident('disarmed');
  const pairs = [...armed].map(([resident, share]) => ({ resident, armed: share, disarmed: disarmed.get(resident)! }));
  const wins = pairs.filter((p) => p.armed > p.disarmed).length;
  const decided = pairs.filter((p) => p.armed !== p.disarmed).length;
  return {
    thief,
    A: { neutral: describe(neutral), 'rare-armed': against('rare-armed'), 'rare-disarmed (descriptive)': against('rare-disarmed') },
    B: {
      armed: describe([...armed.values()]), disarmed: describe([...disarmed.values()]),
      wins, decided, p: binomialP(wins, decided), pairs,
    },
  };
});
for (const { thief, A, B: { pairs, ...B } } of results) console.log(thief, JSON.stringify({ A, B }, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify(results, null, 1)}\n`);
