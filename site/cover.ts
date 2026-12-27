import { SERIES } from './entries.ts';
import type { Verdict } from './entries.ts';
import { MARKS } from './marks.ts';
import { musgo } from './musgo.ts';
import { png } from './png.ts';

const WIDTH = 1200;
const HEIGHT = 630;
const GROUND = 0x10181a;
const RAISED = 0x24312c;
const TONES: Record<Verdict, number> = {
  acierto: 0xa5d683, 'a-medias': 0xf2d27a, fallo: 0xff9db4, 'no-interpretable': 0xc9d2c6, exploratorio: 0xc9d2c6, 'en-marcha': 0xc9d2c6,
};

/** The picture shown where a page is shared: Musgo and the map of experiments, as a PNG. */
export function cover(): Buffer {
  const points = new Uint32Array(WIDTH * HEIGHT).fill(GROUND);
  const square = (left: number, top: number, side: number, colour: number) => {
    for (let y = top; y < top + side; y++) for (let x = left; x < left + side; x++) points[y * WIDTH + x] = colour;
  };
  musgo().forEach((line, y) => line.forEach((colour, x) => { if (colour !== null) square(8 + x * 12, 127 + y * 12, 12, colour); }));
  const [tile, gap, perRow] = [52, 6, 13];
  const lines = SERIES.flatMap(({ entries }) => Array.from({ length: Math.ceil(entries.length / perRow) }, (_, i) => entries.slice(i * perRow, (i + 1) * perRow)));
  const top = Math.round((HEIGHT - lines.length * (tile + gap) + gap) / 2);
  lines.forEach((line, row) => line.forEach(({ verdict }, column) => {
    const [x, y] = [392 + column * (tile + gap), top + row * (tile + gap)];
    square(x, y, tile, RAISED);
    MARKS[verdict].forEach((inks, j) => [...inks].forEach((ink, i) => { if (ink === 'b') square(x + 12 + i * 4, y + 12 + j * 4, 4, TONES[verdict]); }));
  }));
  return png(WIDTH, HEIGHT, (x, y) => points[y * WIDTH + x]);
}
