import type { Genome } from '../../src/sim/genome.ts';
import { OP } from '../../src/sim/genome.ts';

const size = (genome: Genome) => genome.length / 3;
const signed = (byte: number) => (byte << 24) >> 24;
const isJump = (op: number) => op === OP.JMP || op === OP.JZ || op === OP.JGT;
const round = (value: number, count: number) => ((value % count) + count) % count;

/** The program with idle instructions added: before instruction i go gaps[i] of them, and gaps[size] at the end. Every jump still lands on the same instruction. Null if some jump would be too long for a byte. */
export function space(genome: Genome, gaps: readonly number[]): Genome | null {
  const count = size(genome);
  if (gaps.length !== count + 1) throw new Error('one gap per instruction and one for the end');
  const places: number[] = [];
  let next = 0;
  for (let i = 0; i < count; i++) {
    next += gaps[i];
    places.push(next++);
  }
  const total = next + gaps[count];
  const out: Genome = new Uint8Array(total * 3);
  for (let i = 0; i < count; i++) {
    out.set(genome.subarray(i * 3, i * 3 + 3), places[i] * 3);
    if (!isJump(genome[i * 3] % 16)) continue;
    const landing = i + signed(genome[i * 3 + 2]);
    const target = round(landing, count);
    // Whole laps are kept, so that nothing changes without gaps; dropped one by one if the jump no longer fits.
    let laps = Math.floor(landing / count);
    const offset = () => places[target] + laps * total - places[i];
    while (laps !== 0 && (offset() > 127 || offset() < -128)) laps -= Math.sign(laps);
    if (offset() > 127 || offset() < -128) return null;
    out[places[i] * 3 + 2] = offset() & 255;
  }
  return out;
}

/** How well two instructions match: same operation and first register, same operation, or neither. */
const match = (a: Genome, i: number, b: Genome, j: number) => {
  if (a[i * 3] % 16 !== b[j * 3] % 16) return -1;
  return a[i * 3 + 1] % 8 === b[j * 3 + 1] % 8 ? 2 : 1;
};
const GAP = -1;

/** Gaps for both programs that bring most of their instructions face to face, in order (Needleman-Wunsch). */
export function align(a: Genome, b: Genome): [number[], number[]] {
  const [n, m] = [size(a), size(b)];
  const best = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j * GAP : j === 0 ? i * GAP : 0)));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      best[i][j] = Math.max(best[i - 1][j - 1] + match(a, i - 1, b, j - 1), best[i - 1][j] + GAP, best[i][j - 1] + GAP);
    }
  }
  const [gapsA, gapsB]: [number[], number[]] = [new Array(n + 1).fill(0), new Array(m + 1).fill(0)];
  let [i, j] = [n, m];
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && best[i][j] === best[i - 1][j - 1] + match(a, i - 1, b, j - 1)) [i, j] = [i - 1, j - 1];
    else if (i > 0 && best[i][j] === best[i - 1][j] + GAP) {
      gapsB[j]++;
      i--;
    } else {
      gapsA[i]++;
      j--;
    }
  }
  return [gapsA, gapsB];
}
