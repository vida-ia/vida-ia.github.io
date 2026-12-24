import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface World { seed: number; transplant: { advantage: number } | null }

/** Mixed worlds of 035 and 036 with a large local advantage at tick 100,000, and as many of the rest, evenly spread by seed. */
export function chosenWorlds(): { split: number[]; whole: number[] } {
  const worlds = ['035-zonas-juntas', '036-especialistas-a-veces']
    .flatMap((name): World[] => JSON.parse(readFileSync(path(`../${name}/results.json`), 'utf8')).mixed)
    .filter((w) => w.transplant);
  const seeds = (large: boolean) => worlds.filter((w) => (w.transplant!.advantage >= 0.3) === large).map((w) => w.seed);
  const [split, rest] = [seeds(true), seeds(false)];
  return { split, whole: split.map((_, i) => rest[Math.floor((i * rest.length) / split.length)]) };
}
