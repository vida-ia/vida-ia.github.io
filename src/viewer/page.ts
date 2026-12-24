import { disassemble } from '../sim/genome.ts';
import { WheelSteps, shortcut } from './input.ts';
import type { Command, Mode, Report, Speed } from './protocol.ts';
import { ARRIVAL, COUNT, FOUNDER_NAMES, SCENES, SIDE_NAMES, ZONE_NAMES, parsePair, parseSeed, parseTick } from './scenes.ts';
import type { Founder, Opening, Side } from './scenes.ts';
import type { Selected, Snapshot } from './session.ts';
import { sizeOf, sprite } from './sprites.ts';
import { NEWBORN, PEACEFUL, THIEF } from './tracker.ts';
import { View } from './view.ts';

const WIDTH = 128;
const HEIGHT = 128;
/** Highest theft share of the chart; it only grows when a world goes beyond it. */
const CHART_TOP = 0.2;
const KIND_NAMES: Record<number, string> = { [THIEF]: 'Ladrona', [PEACEFUL]: 'Pacífica', [NEWBORN]: 'Recién nacida' };
const DUEL_LEGEND: Record<number, string> = {
  [THIEF]: 'Ladrones que han llegado', [PEACEFUL]: 'Residentes', [NEWBORN]: 'Residentes sin comer aún',
};
const LEGEND: Record<number, string> = {
  [THIEF]: 'Ladronas: roban el 5 % o más', [PEACEFUL]: 'Pacíficas: roban menos', [NEWBORN]: 'Aún no han ganado nada',
};

const at = <T extends Element = HTMLElement>(id: string) => document.getElementById(id) as unknown as T;
const number = new Intl.NumberFormat('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions);
const percent = new Intl.NumberFormat('es-ES', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas = at<HTMLCanvasElement>('world');
const view = new View(canvas, WIDTH, HEIGHT);
const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
const send = (command: Command) => worker.postMessage(command);

let load = 0;
let mode: Mode = { name: 'paused' };
let snapshot: Snapshot | null = null;
let following = false;
let shownProgram = '';

const speed = (): Speed => {
  const value = document.querySelector<HTMLInputElement>('input[name=speed]:checked')!.value;
  return value === 'max' ? null : Number(value);
};
const play = () => send({ type: 'play', speed: speed() });

/** Plays on when a calculation ends; used to start a duel just before the thieves arrive. */
let playAfter = false;

function open(what: Opening): void {
  view.reset();
  snapshot = null;
  setFollowing(false);
  const duel = what.kind === 'challenge';
  view.zones = what.kind === 'zones' ? ZONE_NAMES : [];
  at('zones').hidden = what.kind !== 'zones';
  at('scene-title').textContent = duel ? `Enfrentamiento ${what.pair}` : `Mundo ${what.seed}`;
  for (const kind of [THIEF, PEACEFUL, NEWBORN]) at(`name-${kind}`).textContent = (duel ? DUEL_LEGEND : LEGEND)[kind];
  say('');
  send({ type: 'load', load: ++load, open: what });
  playAfter = duel && !calm;
  if (duel) send({ type: 'goto', tick: ARRIVAL - 10 });
  else if (!calm) play();
}

// ---- Drawing the state ----

function paint(id: string, kind: number, size: number): void {
  const context = at<HTMLCanvasElement>(id).getContext('2d')!;
  context.clearRect(0, 0, 8, 8);
  context.drawImage(sprite(kind, size), 0, 0);
}

function setFollowing(on: boolean): void {
  following = on;
  at('follow').setAttribute('aria-pressed', String(on));
}

function showMode(): void {
  const running = mode.name !== 'paused';
  at('play-text').textContent = mode.name === 'seeking' ? 'Cancelar' : running ? 'Pausar' : 'Reanudar';
  at('play-icon').setAttribute('d', running ? 'M3 2.5h4v11H3zM9 2.5h4v11H9z' : 'M4 2.5v11l9-5.5z');
  at<HTMLButtonElement>('play').disabled = at<HTMLButtonElement>('step').disabled = snapshot?.extinct ?? true;
  const slow = mode.name !== 'playing' || (mode.speed !== null && mode.speed <= 100);
  // A still spark is not motion, so it is drawn when paused even with reduced motion.
  view.flashes = slow && mode.name !== 'seeking' && (!calm || mode.name === 'paused');
  view.glide = !calm && mode.name === 'playing' && mode.speed === 10 ? 100 : 0;
}

function showSelected(selected: Selected | null): void {
  at('nobody').hidden = selected !== null;
  at('somebody').hidden = selected === null;
  if (!selected) return setFollowing(false);
  const { id, kind, alive, tick, energy, generation, eaten, stolen, genome, pc } = selected;
  at('kind').textContent = `${KIND_NAMES[kind]} ${number.format(id)}`;
  at('fate').textContent = alive ? 'Viva' : `Murió en el tick ${number.format(tick + 1)}`;
  paint('portrait', kind, sizeOf(energy));
  at<HTMLButtonElement>('follow').disabled = !alive;
  if (!alive && following) setFollowing(false);
  at('c-energy').textContent = number.format(energy);
  at('c-generation').textContent = number.format(generation);
  at('c-eaten').textContent = number.format(eaten);
  at('c-stolen').textContent = number.format(stolen);
  const list = at('program');
  const program = disassemble(genome);
  if (program !== shownProgram) {
    shownProgram = program;
    at('length').textContent = `${genome.length / 3} instrucciones`;
    list.replaceChildren(...program.split('\n').map((line) => {
      const item = document.createElement('li');
      const [index, text] = line.split(': ');
      item.textContent = `${index.padStart(3)}  ${text}`;
      return item;
    }));
  }
  list.querySelector('.next')?.classList.remove('next');
  if (alive) list.children[pc]?.classList.add('next');
}

function showSnapshot(now: Snapshot): void {
  at('tick').textContent = number.format(now.tick);
  at('living').textContent = now.extinct ? 'Ninguna: extinguido' : number.format(now.ids.length);
  at('eaten').textContent = number.format(now.eaten);
  now.zones.forEach((living, i) => { at(`zone-${i}`).textContent = number.format(living); });
  at('stolen').textContent = number.format(now.stolen);
  at('theft').textContent = percent.format(now.theft);
  for (const kind of [THIEF, PEACEFUL, NEWBORN]) {
    at(`count-${kind}`).textContent = number.format(now.kinds.reduce((sum, k) => sum + Number(k === kind), 0));
  }
  const top = Math.max(CHART_TOP, ...now.history);
  const y = (value: number) => (70 - (value / top) * 68).toFixed(1);
  const span = Math.max(20, now.history.length) - 1;
  at('line').setAttribute('points', now.history.map((value, i) => `${((i / span) * 280).toFixed(1)},${y(value)}`).join(' '));
  for (const end of ['y1', 'y2']) at('threshold').setAttribute(end, y(0.05));
  showSelected(now.selected);
}

const say = (text: string, problem = false) => {
  // Writing only what changes keeps screen readers from repeating it on every frame.
  if (at('goto-status').textContent !== text) at('goto-status').textContent = text;
  at('goto-status').classList.toggle('problem', problem);
  at('target').setAttribute('aria-invalid', String(problem));
};

worker.onmessage = ({ data }: MessageEvent<Report>) => {
  if (data.type === 'error') return fail(data.message);
  if (data.type === 'missing') {
    if (data.load === load) say(data.message, true);
    return;
  }
  waiting = false;
  if (data.load !== load) return; // a world that is no longer open
  const wasSeeking = mode.name === 'seeking';
  ({ mode, snapshot } = data);
  view.show(snapshot);
  if (following && snapshot.selected?.alive) view.centre(snapshot.selected.cell);
  showSnapshot(snapshot);
  showMode();
  // A mistake in the field stays in sight while an earlier calculation goes on.
  if (at('target').getAttribute('aria-invalid') === 'true') return;
  if (mode.name === 'seeking') say(`Calculando: ${Math.floor((100 * snapshot.tick) / mode.target)} %`);
  else if (wasSeeking) {
    say(snapshot.extinct ? 'El mundo se extinguió antes.' : '');
    if (playAfter) play();
    playAfter = false;
  }
};

function fail(message: string): void {
  at('error').textContent = `El visor se ha detenido: ${message}. Recarga la página para volver a empezar.`;
  at('error').hidden = false;
}
worker.onerror = (event) => fail(event.message || 'no se pudo iniciar la simulación');

let waiting = false;
function loop(now: number): void {
  if (!waiting) {
    waiting = true;
    send({ type: 'frame' });
  }
  view.draw(now);
  requestAnimationFrame(loop);
}

// ---- Controls ----

function openScene(): void {
  const { value } = at<HTMLSelectElement>('scene');
  const scene = SCENES[Number(value)];
  at('custom').hidden = value !== 'custom';
  at('duel').hidden = value !== 'duel';
  at('note').textContent = scene ? scene.note
    : value === 'custom' ? 'Elige una semilla: el mismo número da siempre el mismo mundo.'
    : `En el tick ${number.format(ARRIVAL)} llegan los ladrones. El experimento cuenta quién queda en el ${number.format(COUNT)}.`;
  if (scene) open(scene.open);
}

function toggle(): void {
  if (mode.name === 'paused') play();
  else {
    playAfter = false;
    send({ type: 'pause' });
  }
}

at('scene').append(...SCENES.map((scene, i) => new Option(scene.name, String(i))), new Option('Otra semilla…', 'custom'), new Option('Otro enfrentamiento…', 'duel'));
at('side').append(...Object.entries(SIDE_NAMES).map(([value, name]) => new Option(name, value)));
at('founder').append(...Object.entries(FOUNDER_NAMES).map(([value, name]) => new Option(name, value)));
at('legend').append(...[THIEF, PEACEFUL, NEWBORN].map((kind) => {
  const item = document.createElement('li');
  item.innerHTML = `<canvas id="legend-${kind}" width="8" height="8" aria-hidden="true"></canvas><span id="name-${kind}">${LEGEND[kind]}</span><b id="count-${kind}">–</b>`;
  return item;
}));
at('zones').append(...ZONE_NAMES.map((name, i) => {
  const item = document.createElement('div');
  item.innerHTML = `<dt>Viven en ${name.toLowerCase()}</dt><dd id="zone-${i}">–</dd>`;
  return item;
}));
for (const kind of [THIEF, PEACEFUL, NEWBORN]) paint(`legend-${kind}`, kind, 2);

at('scene').addEventListener('change', openScene);
at('custom').addEventListener('submit', (event) => {
  event.preventDefault();
  const seed = parseSeed(at<HTMLInputElement>('seed').value);
  at('seed').setAttribute('aria-invalid', String(seed === null));
  at('seed-error').textContent = seed === null ? 'Escribe un número entero entre 0 y 4.294.967.295.' : '';
  if (seed !== null) open({ kind: 'world', seed, founder: at<HTMLSelectElement>('founder').value as Founder });
});
at('duel').addEventListener('submit', (event) => {
  event.preventDefault();
  const pair = parsePair(at<HTMLInputElement>('pair').value);
  at('pair').setAttribute('aria-invalid', String(pair === null));
  at('pair-error').textContent = pair === null ? 'Escribe un número entre 16.001 y 16.060.' : '';
  if (pair !== null) open({ kind: 'challenge', pair, side: at<HTMLSelectElement>('side').value as Side });
});
at('goto').addEventListener('submit', (event) => {
  event.preventDefault();
  const tick = parseTick(at<HTMLInputElement>('target').value);
  if (tick === null) return say('Escribe un tick entre 0 y 10.000.000.', true);
  say('');
  playAfter = false;
  if (snapshot && tick < snapshot.tick) view.reset();
  send({ type: 'goto', tick });
});
at('play').addEventListener('click', toggle);
at('step').addEventListener('click', () => send({ type: 'step' }));
at('speeds').addEventListener('change', () => { if (mode.name === 'playing') play(); });
at('in').addEventListener('click', () => view.zoom(1));
at('out').addEventListener('click', () => view.zoom(-1));
at('fit').addEventListener('click', () => view.fit());
at('follow').addEventListener('click', () => {
  setFollowing(!following);
  if (following && snapshot?.selected) view.centre(snapshot.selected.cell);
});

/** Input types are used as they are; a select reports "select-one" and buttons "button" or "submit". */
const focusOf = (type: string) => (type.startsWith('select') ? 'select' : type === 'submit' ? 'button' : type);
document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target as HTMLElement & { type?: string };
  const action = shortcut(event.key, target.matches('input, select, button') ? focusOf(target.type!) : 'page', event.repeat);
  if (action === null || snapshot?.extinct) return;
  if (action === 'toggle') toggle();
  else send({ type: 'step' });
  event.preventDefault();
});

const wheel = new WheelSteps();
canvas.addEventListener('wheel', (event) => {
  event.preventDefault();
  const steps = wheel.add(event.deltaY, event.deltaMode);
  if (steps !== 0) view.zoom(steps, event);
}, { passive: false });

let press: { x: number; y: number; moved: boolean } | null = null;
canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  press = { x: event.clientX, y: event.clientY, moved: false };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', (event) => {
  if (!press) return;
  const [dx, dy] = [event.clientX - press.x, event.clientY - press.y];
  if (!press.moved && Math.hypot(dx, dy) < 4) return;
  press = { x: event.clientX, y: event.clientY, moved: true };
  canvas.classList.add('dragging');
  setFollowing(false);
  view.pan(dx, dy);
});
canvas.addEventListener('pointerup', (event) => {
  if (press && !press.moved) send({ type: 'select', id: view.pick(event) });
  press = null;
  canvas.classList.remove('dragging');
});
canvas.addEventListener('pointercancel', () => { press = null; canvas.classList.remove('dragging'); });

new ResizeObserver(() => view.resize()).observe(canvas);
openScene();
requestAnimationFrame(loop);
