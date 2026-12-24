import { crc32, deflateSync } from 'node:zlib';
import { SERIES } from './entries.ts';
import type { Verdict } from './entries.ts';
import { MARKS } from './marks.ts';

const WIDTH = 1200;
const HEIGHT = 630;
const GROUND = 0x10181a;
const RAISED = 0x24312c;
const TONES: Record<Verdict, number> = {
  acierto: 0xa5d683, 'a-medias': 0xf2d27a, fallo: 0xff9db4, 'no-interpretable': 0xc9d2c6, exploratorio: 0xc9d2c6, 'en-marcha': 0xc9d2c6,
};
const CREATURE = ['..yyyy..', '.yyyyyy.', 'yykyykyy', 'yykyykyy', 'yyyyyyyy', '.yyyyyy.', '..yyyy..'];

function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const [length, check] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(data.length);
  check.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, check]);
}

/** The picture shown where a page is shared: a creature and the map of experiments, as a PNG. */
export function cover(): Buffer {
  const rows = Buffer.alloc(HEIGHT * (1 + WIDTH * 3));
  const square = (left: number, top: number, side: number, colour: number) => {
    for (let y = top; y < top + side; y++) for (let x = left; x < left + side; x++) rows.writeUIntBE(colour, y * (1 + WIDTH * 3) + 1 + x * 3, 3);
  };
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) rows.writeUIntBE(GROUND, y * (1 + WIDTH * 3) + 1 + x * 3, 3);
  CREATURE.forEach((line, y) => [...line].forEach((ink, x) => {
    if (ink !== '.') square(48 + x * 32, 203 + y * 32, 32, ink === 'y' ? 0xf2d27a : 0x2b2214);
  }));
  const [tile, gap, perRow] = [52, 6, 13];
  const lines = SERIES.flatMap(({ entries }) => Array.from({ length: Math.ceil(entries.length / perRow) }, (_, i) => entries.slice(i * perRow, (i + 1) * perRow)));
  const top = Math.round((HEIGHT - lines.length * (tile + gap) + gap) / 2);
  lines.forEach((line, row) => line.forEach(({ verdict }, column) => {
    const [x, y] = [392 + column * (tile + gap), top + row * (tile + gap)];
    square(x, y, tile, RAISED);
    MARKS[verdict].forEach((inks, j) => [...inks].forEach((ink, i) => { if (ink === 'b') square(x + 12 + i * 4, y + 12 + j * 4, 4, TONES[verdict]); }));
  }));
  const header = Buffer.alloc(13);
  header.writeUInt32BE(WIDTH, 0);
  header.writeUInt32BE(HEIGHT, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}
