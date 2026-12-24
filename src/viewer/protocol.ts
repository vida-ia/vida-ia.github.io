import type { Opening } from './scenes.ts';
import type { Snapshot } from './session.ts';

/** Ticks per second; null runs as fast as possible. */
export type Speed = number | null;

export type Command =
  | { type: 'load'; load: number; open: Opening }
  | { type: 'play'; speed: Speed }
  | { type: 'pause' }
  | { type: 'step' }
  | { type: 'goto'; tick: number }
  | { type: 'select'; id: number | null }
  /** The page is ready to draw; answered once, as soon as there is something new. */
  | { type: 'frame' };

export type Mode = { name: 'paused' } | { name: 'playing'; speed: Speed } | { name: 'seeking'; target: number };

export type Report =
  | { type: 'frame'; load: number; mode: Mode; snapshot: Snapshot }
  /** The world of that load could not be opened; the viewer keeps working. */
  | { type: 'missing'; load: number; message: string }
  | { type: 'error'; message: string };
