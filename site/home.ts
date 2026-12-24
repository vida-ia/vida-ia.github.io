import type { Command, Report } from '../src/viewer/protocol.ts';
import { View } from '../src/viewer/view.ts';

/** Everybody is born able to steal, so there is something to see from the start. */
const SEED = 15_001;
const START = 1_500;

const canvas = document.getElementById('world') as HTMLCanvasElement;
const status = document.getElementById('status')!;
const toggle = document.getElementById('toggle') as HTMLButtonElement;
const number = new Intl.NumberFormat('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions);

const view = new View(canvas, 128, 128);
const worker = new Worker(new URL('../src/viewer/worker.ts', import.meta.url), { type: 'module' });
const send = (command: Command) => worker.postMessage(command);

let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let ready = false;
let visible = true;
let waiting = false;

function obey(): void {
  toggle.textContent = playing ? 'Pausar' : 'Poner en marcha';
  view.glide = playing ? 100 : 0;
  send(playing && visible ? { type: 'play', speed: 10 } : { type: 'pause' });
}

worker.onmessage = ({ data }: MessageEvent<Report>) => {
  if (data.type !== 'frame') return fail();
  waiting = false;
  const { snapshot, mode } = data;
  // The world is already in sight while it reaches its first moment.
  view.show(snapshot);
  if (!ready && mode.name === 'seeking') return;
  status.textContent = `Se calcula ahora en tu navegador. Tick ${number.format(snapshot.tick)}, ${number.format(snapshot.ids.length)} criaturas. Las rojas viven en parte de robar.`;
  if (ready) return;
  ready = true;
  toggle.hidden = false;
  obey();
};
function fail(): void {
  status.textContent = 'No se ha podido poner en marcha el mundo en este navegador. Los experimentos están más abajo.';
  toggle.hidden = true;
}
worker.onerror = fail;

function loop(now: number): void {
  if (visible) {
    if (!waiting) {
      waiting = true;
      send({ type: 'frame' });
    }
    view.draw(now);
  }
  requestAnimationFrame(loop);
}

toggle.addEventListener('click', () => {
  playing = !playing;
  obey();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (ready) obey();
}).observe(canvas);
new ResizeObserver(() => view.resize()).observe(canvas);
send({ type: 'load', load: 1, open: { kind: 'world', seed: SEED, founder: 'armed' } });
send({ type: 'goto', tick: START });
requestAnimationFrame(loop);
