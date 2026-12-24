import type { Verdict } from './entries.ts';

/** Pixel marks, seven by seven, so that a verdict never depends on colour alone. */
export const MARKS: Record<Verdict, string[]> = {
  acierto: ['.......', '......b', '.....bb', 'b...bb.', 'bb.bb..', '.bbb...', '..b....'],
  'a-medias': ['bbbbbbb', 'bbb...b', 'bbb...b', 'bbb...b', 'bbb...b', 'bbb...b', 'bbbbbbb'],
  fallo: ['b.....b', 'bb...bb', '.bb.bb.', '..bbb..', '.bb.bb.', 'bb...bb', 'b.....b'],
  'no-interpretable': ['.bbbbb.', 'bb...bb', '.....bb', '...bbb.', '...b...', '.......', '...b...'],
  exploratorio: ['.bbbb..', 'b....b.', 'b....b.', 'b....b.', '.bbbb..', '.....b.', '......b'],
  'en-marcha': ['.......', '.......', '.......', 'b..b..b', '.......', '.......', '.......'],
};
