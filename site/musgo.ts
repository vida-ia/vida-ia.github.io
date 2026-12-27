const SIDE = 32;
const INKS: Record<string, string> = { y: '#f2d27a', s: '#c99a45', k: '#2b2214', l: '#a5d683', L: '#c6ec9f', g: '#6fa957', d: '#4c7f45', p: '#ff9db4', r: '#e0406a' };
/** Musgo for small places, such as the tab and the header. */
const SMALL = [
  '.......pp.......',
  '..pp...pr...pp..',
  '..pr...g....pr..',
  '...g.llgLll.g...',
  '...glLllllllg...',
  '..lLlllllLllll..',
  '.llllglllllgllg.',
  '.lldldldldldldg.',
  'ldyyyyyyyyyyyydg',
  'gyyykyyyyyykyyyd',
  '.yyykyyyyyykyyy.',
  '.yyykyyyyyykyys.',
  '.yyyyykyykyyyys.',
  '..yyyyykkyyyss..',
  '...yyyyyyysss...',
  '.....sssss......',
];

/** The small Musgo as an SVG of 16 by 16, with one path per colour. */
export function musgoSvg(attributes: string): string {
  const paths = Object.entries(INKS).map(([ink, colour]) => {
    const runs = SMALL.flatMap((line, y) => [...line.matchAll(new RegExp(`${ink}+`, 'g'))].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`));
    return `<path fill="${colour}" d="${runs.join('')}"/>`;
  });
  return `<svg viewBox="0 0 16 16" ${attributes}>${paths.join('')}</svg>`;
}

/** Musgo in full: 32 rows of 32 colours, null where there is nothing. */
export function musgo(): (number | null)[][] {
  const grid = Array.from({ length: SIDE }, () => Array<number | null>(SIDE).fill(null));
  const put = (x: number, y: number, colour: number) => { if (x >= 0 && y >= 0 && x < SIDE && y < SIDE) grid[y][x] = colour; };
  const body = (x: number, y: number, r = 0) => ((x - 15.5) / (9.6 + r)) ** 2 + ((y - 18) / (8.6 + r)) ** 2 <= 1;
  const noise = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  // Body, lit from the upper left
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) if (body(x, y)) {
    const d = (x - 15.5) / 9.6 * 0.5 + (y - 18) / 8.6;
    put(x, y, d > 0.78 ? 0xc99a45 : d > 0.5 ? 0xe0b95c : 0xf2d27a);
  }
  // Moss cap with an uneven, dripping edge
  const drip = [18, 19, 18, 16, 15, 16, 14, 13, 14, 13, 12, 13, 13, 12, 13, 14, 13, 15, 14, 16, 17, 19, 18, 17];
  for (let y = 0; y < SIDE; y++) for (let x = 4; x < 28; x++) if (body(x, y, 1.1) && y <= drip[x - 4]) {
    const edge = y === drip[x - 4], n = noise(x, y), light = (x - 15.5) * 0.06 + (y - 12) * 0.12;
    put(x, y, edge ? 0x4c7f45 : n > 0.72 + light * 0.3 ? 0xc6ec9f : n < 0.2 + light * 0.35 ? 0x6fa957 : 0xa5d683);
  }
  // Moss sprouts: a stem and its capsule
  for (const [x, base, h, lean] of [[10, 10, 4, -1], [16, 8, 5, 0], [21, 10, 3, 1]]) {
    for (let k = 0; k < h; k++) put(x + (k >= h - 1 ? lean : 0), base - k, 0x6fa957);
    const [cx, cy] = [x + lean, base - h];
    put(cx, cy, 0xff9db4); put(cx, cy - 1, 0xff9db4); put(cx + 1, cy, 0xe0406a); put(cx + 1, cy - 1, 0xff9db4);
  }
  // Eyes with a glint, and a small smile
  for (const x of [11, 18]) for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) put(x + i, 17 + j, j === 0 && i === 0 ? 0xffffff : 0x2b2214);
  for (const [x, y] of [[14, 22], [15, 23], [16, 23], [17, 22]]) put(x, y, 0x2b2214);
  for (const x of [9, 21]) { put(x, 22, 0xf0a77a); put(x + 1, 22, 0xf0a77a); }
  return grid;
}
