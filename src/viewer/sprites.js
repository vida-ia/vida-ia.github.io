import { NEWBORN, PEACEFUL, THIEF } from './tracker.js';

/** Pixels per side of every sprite. */
export const SPRITE = 8;

/** Colours of each kind; the page takes the ones of the legend from here too. */
export const COLOURS                                                                             = {
  [NEWBORN]: { body: '#cfe6ea', shade: '#8fb4bd', eye: '#1c2b2c', mark: '#ffffff' },
  [PEACEFUL]: { body: '#f2d27a', shade: '#b98a3c', eye: '#2b2214', mark: '#fff3c9' },
  [THIEF]: { body: '#e0406a', shade: '#8a1d47', eye: '#ffffff', mark: '#ffd9e2' },
};

/** b body, s shade, e eye, m mark. Peaceful ones are round; thieves have horns, a spiked outline and fangs. */
const DRAWINGS                           = {
  [NEWBORN]: ['...........................mb......bbs.....bbs......ss..........'],
  [PEACEFUL]: [
    '..................bb.....mbbb....ebeb....bbbb.....ss............',
    '..........bbbb...mbbbbb..bebbeb..bebbeb..bbbbbb...ssss..........',
    '..bbbb...mbbbbb.mbbbbbbbbbebbebbbbebbebbbbbbbbbb.sbbbbs...ssss..',
  ],
  [THIEF]: [
    '.................b..b....bbbb....ebbe....bmmb....s..s...........',
    '.b....b..bb..bb..bbbbbb..bebbeb..bbbbbb..smbbms..s.ss.s.........',
    'b......bbb....bbbbbbbbbbbbebbebb.bbbbbb.sbmbbmbsssbbbbsss.s..s.s',
  ],
};

/** 0 to 2, on a logarithmic scale: bodies hold from a few units to tens of thousands. */
export function sizeOf(energy        )         {
  return energy < 200 ? 0 : energy < 2_000 ? 1 : 2;
}

const cache = new Map                           ();

/** Replace this function to use other artwork. */
export function sprite(kind        , size        )                    {
  const drawings = DRAWINGS[kind];
  const index = Math.min(size, drawings.length - 1);
  const key = `${kind}-${index}`;
  let canvas = cache.get(key);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = canvas.height = SPRITE;
    const context = canvas.getContext('2d') ;
    const { body, shade, eye, mark } = COLOURS[kind];
    const inks                         = { b: body, s: shade, e: eye, m: mark };
    [...drawings[index]].forEach((ink, i) => {
      if (ink === '.') return;
      context.fillStyle = inks[ink];
      context.fillRect(i % SPRITE, Math.floor(i / SPRITE), 1, 1);
    });
    cache.set(key, canvas);
  }
  return canvas;
}
