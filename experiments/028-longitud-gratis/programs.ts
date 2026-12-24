import { PROGRAMS as LONG } from '../026-precio-del-reflejo/programs.ts';
import { PROGRAMS as SHORT } from '../027-reflejo-corto/programs.ts';

export const PROGRAMS = { ...LONG, short: SHORT.short };
export type Program = keyof typeof PROGRAMS;

export const CONTRASTS: readonly (readonly [Program, Program])[] = [
  ['skittish', 'armed'], ['short', 'armed'], ['padded', 'armed'], ['brisk', 'armed'],
];
