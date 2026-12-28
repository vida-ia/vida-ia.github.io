/** Prints the seeds of experiment 078 where, with the habit from home, both halves lived, the genes had stopped crossing and the two were still specialists. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

interface Moment { living: number[]; mixed: number; foreign: number }
interface Row { seed: number; arms: { ready: { course: Moment[]; home: { onCrumbs: number | null; onFeasts: number | null } } } | null }

export function closedWorlds(): number[] {
  const { rows } = JSON.parse(readFileSync(fileURLToPath(new URL('../078-solo-genes/results.json', import.meta.url)), 'utf8')) as { rows: Row[] };
  return rows.filter(({ arms }) => {
    if (!arms) return false;
    const { course, home } = arms.ready;
    const [earlier, last] = course.slice(-2);
    return !last.living.includes(0) && (last.foreign - earlier.foreign) / (last.mixed - earlier.mixed) < 0.01
      && home.onCrumbs !== null && home.onFeasts !== null && home.onCrumbs - home.onFeasts >= 0.3;
  }).map(({ seed }) => seed);
}

if (import.meta.main) console.log(closedWorlds().join('\n'));
