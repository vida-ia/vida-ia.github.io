import { parseConfig } from '../sim/config.ts';
import type { SimConfig } from '../sim/config.ts';
import type { Command, Mode, Report } from './protocol.ts';
import { fromHex } from '../sim/genome.ts';
import type { Genome } from '../sim/genome.ts';
import type { Opening } from './scenes.ts';
import { openChallenge, openWorld, openZones } from './session.ts';
import type { Session } from './session.ts';

/** Longest stretch of work, in milliseconds, before looking at new messages. */
const SLICE = 12;

const scope = self as unknown as {
  postMessage(report: Report): void;
  onmessage: ((event: MessageEvent<Command>) => void) | null;
};

let config: SimConfig;
let session: Session | undefined;
let load = 0;
/** Builds the open world again from its start. */
let create: () => Session;
let mode: Mode = { name: 'paused' };
let wanted = false;
let changed = false;
let timer: ReturnType<typeof setTimeout> | undefined;
/** Ticks owed at a fixed speed, and when they were last counted. */
let owed = 0;
let counted = 0;

function report(): void {
  if (!wanted || !changed || !session) return;
  wanted = changed = false;
  scope.postMessage({ type: 'frame', load, mode, snapshot: session.snapshot() });
}

function setMode(next: Mode): void {
  mode = next;
  changed = true;
  owed = 0;
  counted = performance.now();
  clearTimeout(timer);
  if (mode.name !== 'paused') timer = setTimeout(() => guard(work), 0);
}

function work(): void {
  if (!session) return;
  const start = performance.now();
  let pause = 0;
  if (mode.name === 'playing' && mode.speed !== null) {
    // After a stall, skip the missed ticks instead of racing to recover them.
    owed = Math.min(owed + ((start - counted) * mode.speed) / 1000, Math.max(2, mode.speed / 10));
    counted = start;
    while (owed >= 1 && !session.extinct && performance.now() - start < SLICE) { session.step(); owed--; changed = true; }
    if (owed < 1) pause = ((1 - owed) * 1000) / mode.speed;
  } else {
    const target = mode.name === 'seeking' ? mode.target : Infinity;
    while (session.world.tick < target && !session.extinct && performance.now() - start < SLICE) { session.step(); changed = true; }
    if (session.world.tick >= target) return finish();
  }
  if (session.extinct) return finish();
  report();
  timer = setTimeout(() => guard(work), pause);
}

function finish(): void {
  setMode({ name: 'paused' });
  report();
}

/** Files of the repository, wherever the viewer is served from. */
const repository = (path: string) => fetch(new URL(`../../${path}`, import.meta.url));

async function genomes(path: string): Promise<Genome[]> {
  const response = await repository(path);
  if (!response.ok) throw new Error(`Faltan los datos de este enfrentamiento (${path}). Se generan con el experimento.`);
  return (await response.text()).split('\n').filter((line) => line !== '').map((line) => fromHex(JSON.parse(line).genome));
}

async function prepare(open: Opening): Promise<() => Session> {
  if (open.kind === 'world') return () => openWorld(config, open);
  if (open.kind === 'zones') return () => openZones(config, open.seed);
  const [population, thieves] = await Promise.all([
    genomes(`runs/016/${open.pair}-${open.side}.jsonl`), genomes('runs/001/baseline-2030.jsonl'),
  ]);
  return () => openChallenge(config, population, thieves);
}

async function open(command: Extract<Command, { type: 'load' }>): Promise<void> {
  ({ load } = command);
  setMode({ name: 'paused' });
  session = undefined;
  try {
    create = await prepare(command.open);
  } catch (error) {
    scope.postMessage({ type: 'missing', load, message: (error as Error).message });
    return;
  }
  session = create();
  report();
}

function obey(command: Command): void {
  if (command.type === 'frame') wanted = true;
  // Without a world there is nothing to command until another one is opened.
  if (!session) return;
  switch (command.type) {
    case 'play':
      if (!session.extinct) setMode({ name: 'playing', speed: command.speed });
      break;
    case 'pause':
      setMode({ name: 'paused' });
      break;
    case 'step':
      setMode({ name: 'paused' });
      if (!session.extinct) session.step();
      break;
    case 'goto':
      if (command.tick < session.world.tick) session = create();
      setMode({ name: 'seeking', target: command.tick });
      break;
    case 'select':
      session.select(command.id);
      changed = true;
      break;
  }
  report();
}

const guard = (action: () => void) => {
  try {
    action();
  } catch (error) {
    clearTimeout(timer);
    scope.postMessage({ type: 'error', message: error instanceof Error ? error.message : String(error) });
  }
};

// Messages that arrive before the configuration wait for it.
const ready = repository('experiments/baseline.json').then(async (response) => {
  if (!response.ok) throw new Error(`no se pudo leer baseline.json (${response.status})`);
  config = parseConfig(await response.json());
});
ready.catch((error: Error) => scope.postMessage({ type: 'error', message: error.message }));
// Opening a world may wait for files; what follows is obeyed afterwards, in order.
let queue: Promise<void> = ready;
scope.onmessage = ({ data }) => {
  queue = queue.then(() => (data.type === 'load' ? open(data) : guard(() => obey(data))));
  queue.catch(() => {});
};
