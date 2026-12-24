/** Kind of element that has the focus: "text", "select", "radio", "button" or anything else. */
export type Focus = string;

/** What a key does, or null to leave it to the browser. */
export function shortcut(key: string, focus: Focus, repeat: boolean): 'toggle' | 'step' | null {
  if (focus === 'text' || focus === 'select') return null;
  if (key === '.') return 'step';
  return key === ' ' && focus !== 'button' && !repeat ? 'toggle' : null;
}

/** Pixels of wheel movement for one zoom step; a mouse notch is worth more than this. */
const PIXELS = 60;
const PIXELS_PER_LINE = 33;

/** Turns wheel events into zoom steps, so that a trackpad gesture does not jump through every level. */
export class WheelSteps {
  #sum = 0;

  /** Returns 1 to zoom in, -1 to zoom out and 0 while the movement is still small. */
  add(delta: number, mode: number): number {
    const pixels = mode === 0 ? delta : delta * PIXELS_PER_LINE;
    if (Math.sign(pixels) !== Math.sign(this.#sum)) this.#sum = 0;
    this.#sum += pixels;
    if (Math.abs(this.#sum) < PIXELS) return 0;
    const step = -Math.sign(this.#sum);
    this.#sum = 0;
    return step;
  }
}
