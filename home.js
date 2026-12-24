                                                                 
import { View } from './src/viewer/view.js';

/** Everybody is born able to steal, so there is something to see from the start. */
const SEED = 15_001;
const START = 1_500;

const canvas = document.getElementById('world')                     ;
const status = document.getElementById('status') ;
const toggle = document.getElementById('toggle')                     ;
const number = new Intl.NumberFormat('es-ES', { useGrouping: 'always' }                            );

const view = new View(canvas, 128, 128);
const worker = new Worker(new URL('./src/viewer/worker.js', import.meta.url), { type: 'module' });
const send = (command         ) => worker.postMessage(command);

let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let ready = false;
let visible = true;
let waiting = false;

function obey()       {
  toggle.textContent = playing ? 'Pausar' : 'Poner en marcha';
  view.glide = playing ? 100 : 0;
  send(playing && visible ? { type: 'play', speed: 10 } : { type: 'pause' });
}

worker.onmessage = ({ data }                      ) => {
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
function fail()       {
  status.textContent = 'No se ha podido poner en marcha el mundo en este navegador. Los experimentos están más abajo.';
  toggle.hidden = true;
}
worker.onerror = fail;

function loop(now        )       {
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
