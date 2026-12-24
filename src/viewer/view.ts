import type { Snapshot } from './session.ts';
import { COLOURS, SPRITE, sizeOf, sprite } from './sprites.ts';
import { PEACEFUL, THIEF } from './tracker.ts';

/** Canvas pixels per cell. From 8 on, creatures are drawn with their sprite at a whole scale. */
const ZOOMS = [2, 3, 4, 6, 8, 16, 24, 32, 48, 64];
const FIRST_ZOOM = 32;
/** Bare soil first, then more and more food. */
const GROUND = [[25, 33, 31], [31, 45, 38], [38, 58, 44], [47, 75, 50], [61, 96, 58], [82, 122, 68]];
const FOOD_STEPS = [1, 11, 21, 41, 71];
/** Pixel of every food level, as the little-endian integer that ImageData stores. */
const PIXELS = Uint32Array.from({ length: 256 }, (_, food) => {
  const [red, green, blue] = GROUND[FOOD_STEPS.filter((from) => food >= from).length];
  return ((255 << 24) | (blue << 16) | (green << 8) | red) >>> 0;
});
const FLASH = '#fff7e0';
const BORDER = '#ece8d8';
const LABEL = { ground: '#10181a', text: '#ece8d8' };

export class View {
  readonly #canvas: HTMLCanvasElement;
  readonly #context: CanvasRenderingContext2D;
  readonly #ground = document.createElement('canvas');
  readonly #width: number;
  readonly #height: number;
  #zoom = FIRST_ZOOM;
  /** World position, in cells, at the centre of the canvas. */
  #x: number;
  #y: number;
  #snapshot: Snapshot | null = null;
  #previous = new Map<number, number>();
  #arrived = 0;
  /** Milliseconds in which creatures glide to their new cell; 0 makes them jump. */
  glide = 0;
  flashes = true;
  /** Names of the zones, west to east; empty when the world has none. */
  zones: readonly string[] = [];

  constructor(canvas: HTMLCanvasElement, width: number, height: number) {
    this.#canvas = canvas;
    this.#context = canvas.getContext('2d', { alpha: false })!;
    this.#width = this.#ground.width = width;
    this.#height = this.#ground.height = height;
    this.#x = width / 2;
    this.#y = height / 2;
  }

  show(snapshot: Snapshot): void {
    const last = this.#snapshot;
    if (last && snapshot.tick !== last.tick) {
      this.#previous = new Map();
      if (snapshot.tick === last.tick + 1) last.ids.forEach((id, i) => this.#previous.set(id, last.cells[i]));
      this.#arrived = performance.now();
    }
    this.#snapshot = snapshot;
    const image = new ImageData(this.#width, this.#height);
    const pixels = new Uint32Array(image.data.buffer);
    for (let cell = 0; cell < pixels.length; cell++) pixels[cell] = PIXELS[snapshot.food[cell]];
    this.#ground.getContext('2d')!.putImageData(image, 0, 0);
  }

  /** Forgets the last world, so that nothing glides from it. */
  reset(): void {
    this.#snapshot = null;
    this.#previous = new Map();
  }

  resize(): void {
    const { clientWidth, clientHeight } = this.#canvas;
    this.#canvas.width = Math.max(1, Math.round(clientWidth * devicePixelRatio));
    this.#canvas.height = Math.max(1, Math.round(clientHeight * devicePixelRatio));
    this.#clamp();
  }

  /** Changes the zoom by whole steps, keeping the given page point still. */
  zoom(steps: number, at?: { x: number; y: number }): void {
    const point = at ?? this.#middle();
    const before = this.#toWorld(point);
    const index = ZOOMS.indexOf(this.#zoom) + steps;
    this.#zoom = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, index))];
    const after = this.#toWorld(point);
    this.#x += before.x - after.x;
    this.#y += before.y - after.y;
    this.#clamp();
  }

  fit(): void {
    const { width, height } = this.#canvas;
    this.#zoom = ZOOMS.findLast((z) => z * this.#width <= width && z * this.#height <= height) ?? ZOOMS[0];
    this.#clamp();
  }

  /** Moves by page pixels. */
  pan(dx: number, dy: number): void {
    this.#x -= (dx * devicePixelRatio) / this.#zoom;
    this.#y -= (dy * devicePixelRatio) / this.#zoom;
    this.#clamp();
  }

  centre(cell: number): void {
    this.#x = (cell % this.#width) + 0.5;
    this.#y = Math.floor(cell / this.#width) + 0.5;
    this.#clamp();
  }

  /** Id of the creature nearest to a page point, within one cell or a few pixels; null when there is none. */
  pick(point: { x: number; y: number }): number | null {
    if (!this.#snapshot) return null;
    const { x, y } = this.#toWorld(point);
    let best: number | null = null;
    let reach = Math.max(0.75, (6 * devicePixelRatio) / this.#zoom);
    this.#snapshot.cells.forEach((cell, i) => {
      const away = Math.hypot((cell % this.#width) + 0.5 - x, Math.floor(cell / this.#width) + 0.5 - y);
      if (away < reach) { reach = away; best = this.#snapshot!.ids[i]; }
    });
    return best;
  }

  draw(now: number): void {
    // Moving the window to another screen changes the pixel ratio without resizing the element.
    if (this.#canvas.width !== Math.max(1, Math.round(this.#canvas.clientWidth * devicePixelRatio))) this.resize();
    const { width, height } = this.#canvas;
    const context = this.#context;
    const zoom = this.#zoom;
    context.imageSmoothingEnabled = false;
    context.fillStyle = '#10181a';
    context.fillRect(0, 0, width, height);
    if (!this.#snapshot) return;
    const left = Math.round(width / 2 - this.#x * zoom);
    const top = Math.round(height / 2 - this.#y * zoom);
    context.drawImage(this.#ground, left, top, this.#width * zoom, this.#height * zoom);

    const { ids, cells, energies, kinds, flashes, selected } = this.#snapshot;
    const progress = this.glide > 0 ? Math.max(0, Math.min(1, (now - this.#arrived) / this.glide)) : 1;
    cells.forEach((cell, i) => {
      const { x, y } = this.#between(this.#previous.get(ids[i]) ?? cell, cell, progress);
      const px = Math.round(left + x * zoom);
      const py = Math.round(top + y * zoom);
      if (px < -zoom || py < -zoom || px > width || py > height) return;
      if (zoom >= SPRITE) {
        context.drawImage(sprite(kinds[i], sizeOf(energies[i])), px, py, zoom, zoom);
      } else {
        // Too small for a drawing: thieves fill the cell and the others leave a margin.
        const margin = kinds[i] === THIEF ? 0 : Math.max(1, Math.floor(zoom / 4));
        context.fillStyle = COLOURS[kinds[i]].body;
        context.fillRect(px, py, zoom - margin, zoom - margin);
      }
    });
    if (this.flashes && zoom >= SPRITE) this.#drawFlashes(flashes, left, top);
    this.#drawZones(left, top);
    if (selected?.alive) {
      const { x, y } = this.#between(this.#previous.get(selected.id) ?? selected.cell, selected.cell, progress);
      const line = Math.max(2, Math.round(zoom / 12));
      context.strokeStyle = COLOURS[PEACEFUL].mark;
      context.lineWidth = line;
      context.strokeRect(left + x * zoom - line, top + y * zoom - line, zoom + 2 * line, zoom + 2 * line);
    }
  }

  /** A line between zones and the name of each one at its top, always in sight. */
  #drawZones(left: number, top: number): void {
    if (this.zones.length < 2) return;
    const context = this.#context;
    const strip = (this.#width / this.zones.length) * this.#zoom;
    const dot = Math.max(1, Math.round(devicePixelRatio));
    const bottom = Math.min(this.#canvas.height, top + this.#height * this.#zoom);
    const start = Math.max(0, top);
    context.font = `600 ${Math.round(13 * devicePixelRatio)}px system-ui, 'Segoe UI', sans-serif`;
    context.textBaseline = 'middle';
    context.textAlign = 'center';
    this.zones.forEach((name, i) => {
      const from = left + i * strip;
      if (i > 0) {
        context.fillStyle = BORDER;
        context.fillRect(Math.round(from - dot / 2), start, dot, bottom - start);
      }
      const seen = [Math.max(0, from), Math.min(this.#canvas.width, from + strip)];
      const [width, height] = [context.measureText(name).width + 20 * devicePixelRatio, 26 * devicePixelRatio];
      if (seen[1] - seen[0] < width) return;
      const middle = (seen[0] + seen[1]) / 2;
      const y = start + 12 * devicePixelRatio;
      context.fillStyle = LABEL.ground;
      context.fillRect(Math.round(middle - width / 2), Math.round(y), Math.round(width), Math.round(height));
      context.fillStyle = LABEL.text;
      context.fillText(name, middle, y + height / 2);
    });
  }

  /** A square pixel spark that goes from the victim to the attacker. */
  #drawFlashes(flashes: Uint16Array, left: number, top: number): void {
    const zoom = this.#zoom;
    const dot = zoom / SPRITE;
    this.#context.fillStyle = FLASH;
    for (let i = 0; i < flashes.length; i += 2) {
      const a = { x: flashes[i] % this.#width, y: Math.floor(flashes[i] / this.#width) };
      const b = { x: flashes[i + 1] % this.#width, y: Math.floor(flashes[i + 1] / this.#width) };
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) !== 1) continue; // across the edge of the map
      for (let k = 1; k <= 5; k++) {
        const size = k === 3 ? 2 : 1;
        const x = left + (a.x + ((b.x - a.x) * k) / 6 + 0.5) * zoom;
        const y = top + (a.y + ((b.y - a.y) * k) / 6 + 0.5) * zoom;
        this.#context.fillRect(Math.round(x - (size * dot) / 2), Math.round(y - (size * dot) / 2), size * dot, size * dot);
      }
    }
  }

  /** Position between two neighbouring cells; jumps when they are at opposite edges. */
  #between(from: number, to: number, progress: number): { x: number; y: number } {
    const end = { x: to % this.#width, y: Math.floor(to / this.#width) };
    const start = { x: from % this.#width, y: Math.floor(from / this.#width) };
    if (Math.abs(end.x - start.x) + Math.abs(end.y - start.y) !== 1) return end;
    return { x: start.x + (end.x - start.x) * progress, y: start.y + (end.y - start.y) * progress };
  }

  #middle(): { x: number; y: number } {
    const box = this.#canvas.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }

  #toWorld(point: { x: number; y: number }): { x: number; y: number } {
    const box = this.#canvas.getBoundingClientRect();
    return {
      x: this.#x + ((point.x - box.left) * devicePixelRatio - this.#canvas.width / 2) / this.#zoom,
      y: this.#y + ((point.y - box.top) * devicePixelRatio - this.#canvas.height / 2) / this.#zoom,
    };
  }

  /** Keeps the map in sight; when it is smaller than the canvas, it stays centred. */
  #clamp(): void {
    const limit = (value: number, size: number, pixels: number) => {
      const half = pixels / this.#zoom / 2;
      return half * 2 >= size ? size / 2 : Math.max(half, Math.min(size - half, value));
    };
    this.#x = limit(this.#x, this.#width, this.#canvas.width);
    this.#y = limit(this.#y, this.#height, this.#canvas.height);
  }
}
