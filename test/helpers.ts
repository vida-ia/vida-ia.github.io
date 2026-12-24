import { readFileSync } from 'node:fs';
import { parseConfig, withoutMutation } from '../src/sim/config.ts';
import type { SimConfig } from '../src/sim/config.ts';
import type { World } from '../src/sim/world.ts';

export const baseline: SimConfig = parseConfig(
  JSON.parse(readFileSync(new URL('../experiments/baseline.json', import.meta.url), 'utf8')),
);

/** 8 x 8 world without packets or mutation. */
export const quiet: SimConfig = withoutMutation({ ...baseline, width: 8, height: 8, packetsPerTick: 0, founders: 1 });

export function energyBalance(world: World): number {
  const food = world.food.reduce((sum, n) => sum + n, 0);
  const bodies = world.organisms().reduce((sum, o) => sum + o.energy, 0);
  const { initial, injected, dissipated } = world.totals;
  return initial + injected - food - bodies - dissipated;
}
