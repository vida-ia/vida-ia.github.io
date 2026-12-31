import { MAX_INSTRUCTIONS } from './genome.js';
                                          
                                    

/** Share of instructions that are the same, byte by byte, in the same place of both; what only the longer one has counts as different. */
export function likeness(a        , b        )         {
  const shared = Math.min(a.length, b.length);
  let same = 0;
  for (let i = 0; i < shared; i += 3) if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) same++;
  return (same * 3) / Math.max(a.length, b.length);
}

/** A copy of the parent with one block of instructions taken from the same place of the partner; it keeps the parent's length. */
export function mix(parent        , partner        , rng     )         {
  const shared = Math.min(parent.length, partner.length) / 3;
  const start = rng.below(shared);
  const size = 1 + rng.below(shared - start);
  const child         = parent.slice();
  child.set(partner.subarray(start * 3, (start + size) * 3), start * 3);
  return child;
}

/** A copy of the parent with a random instruction, never its own, wherever the mixed child differs from it: as different from the parent, with nothing taken from the partner. Both must be as long. */
export function noise(parent        , mixed        , rng     )         {
  const child         = parent.slice();
  const own = (genome        , i        ) => genome[i] === parent[i] && genome[i + 1] === parent[i + 1] && genome[i + 2] === parent[i + 2];
  for (let i = 0; i < parent.length; i += 3) {
    if (own(mixed, i)) continue;
    do child.set([rng.below(256), rng.below(256), rng.below(256)], i); while (own(child, i));
  }
  return child;
}

const GAP = -1;

/** How well an instruction of each matches: same operation and first register, same operation, or neither. */
function match(a        , i        , b        , j        )         {
  if (a[i * 3] % 16 !== b[j * 3] % 16) return -1;
  return a[i * 3 + 1] % 8 === b[j * 3 + 1] % 8 ? 2 : 1;
}

/** The instructions of both, in order, face to face where they match best (Needleman-Wunsch); -1 faces what only the other has. */
function lineUp(a        , b        )                     {
  const [n, m] = [a.length / 3, b.length / 3];
  const width = m + 1;
  const best = new Int32Array((n + 1) * width);
  for (let j = 1; j <= m; j++) best[j] = j * GAP;
  for (let i = 1; i <= n; i++) {
    best[i * width] = i * GAP;
    for (let j = 1; j <= m; j++) {
      const at = i * width + j;
      best[at] = Math.max(best[at - width - 1] + match(a, i - 1, b, j - 1), best[at - width] + GAP, best[at - 1] + GAP);
    }
  }
  const facing                     = [];
  let [i, j] = [n, m];
  while (i > 0 || j > 0) {
    const at = i * width + j;
    if (i > 0 && j > 0 && best[at] === best[at - width - 1] + match(a, i - 1, b, j - 1)) facing.push([--i, --j]);
    else if (i > 0 && best[at] === best[at - width] + GAP) facing.push([--i, -1]);
    else facing.push([-1, --j]);
  }
  return facing.reverse();
}

/** A copy of the parent with one block taken from the partner, once both are lined up; what only one of them has inside the block comes or goes with it. */
export function mixAligned(parent        , partner        , rng     )         {
  const facing = lineUp(parent, partner);
  const start = rng.below(facing.length);
  const end = start + 1 + rng.below(facing.length - start);
  const bytes           = [];
  facing.forEach(([own, other], at) => {
    const [source, i] = at >= start && at < end ? [partner, other] : [parent, own];
    if (i >= 0) bytes.push(source[i * 3], source[i * 3 + 1], source[i * 3 + 2]);
  });
  return bytes.length ? Uint8Array.from(bytes.slice(0, MAX_INSTRUCTIONS * 3)) : parent.slice();
}
