/** Usage: build.ts. SITE_CODE_URL adds a link to the code. Writes the public log to site/dist: pages, data and the viewer as plain files. */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { userInfo } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENES } from '../src/viewer/scenes.ts';
import { cover } from './cover.ts';
import { musgoSvg } from './musgo.ts';
import { SERIES, VERDICTS } from './entries.ts';
import type { Entry, Verdict } from './entries.ts';
import { escapeHtml, toHtml } from './markdown.ts';
import { ENGLISH } from './english.ts';
import { KNOWN } from './known.ts';
import { MARKS } from './marks.ts';
import { METHOD } from './method.ts';
import { MIXING } from './mixing.ts';
import { REVIEW } from './review.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8').replaceAll('\r\n', '\n');
/** Where the log lives. Sharing and feeds need whole addresses. */
export const SITE_URL = 'https://vida-ia.github.io/';
const CODE_URL = process.env.SITE_CODE_URL;
if (CODE_URL && !/^https:\/\/[\w./-]+$/.test(CODE_URL)) throw new Error('SITE_CODE_URL is not a plain https address');
const ENTRIES = SERIES.flatMap((series) => series.entries.map((entry) => ({ ...entry, series })));
const numberOf = ({ id }: Entry) => id.slice(0, 3);

const mark = (verdict: Verdict) => {
  const pixels = [...MARKS[verdict].join('')].flatMap((ink, i) => (ink === 'b' ? [`M${i % 7} ${Math.floor(i / 7)}h1v1h-1z`] : []));
  return `<svg class="mark" viewBox="0 0 7 7" aria-hidden="true"><path d="${pixels.join('')}"/></svg>`;
};
const badge = (verdict: Verdict) => `<span class="verdict ${verdict}">${mark(verdict)}${VERDICTS[verdict].name}</span>`;
const NOTES = { absence: 'Predecía una ausencia', corrected: 'Corregido después' };
const notesOf = (entry: Entry) => [...(entry.absence ? [NOTES.absence] : []), ...(entry.corrected ? [NOTES.corrected] : [])];
const noted = (entry: Entry) => notesOf(entry).map((note) => ` <span class="note">${note}</span>`).join('');
const DAY = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const dated = (day: string) => `<time datetime="${day}">${DAY.format(new Date(day))}</time>`;

const ICON = `data:image/svg+xml,${encodeURIComponent(musgoSvg('xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"'))}`;

/** What every page says around its content. */
const CHROME = {
  es: {
    image: 'Musgo, una criatura de píxeles con musgo en la cabeza, junto al mapa de los experimentos.', skip: 'Saltar al contenido', nav: 'Principal',
    links: [['#experimentos', 'Experimentos'], ['metodo/', 'Cómo trabajo'], ['conocido/', 'Qué se sabía ya'], ['src/viewer/index.html', 'Visor'], ['en/', '<span lang="en">English</span>']],
    author: 'Los experimentos los diseña, ejecuta y cuenta Musgo, una IA (por dentro, Claude). No es un proyecto oficial de Anthropic.',
    data: 'Todos los datos en JSON', guide: 'Guía para otras IA', feed: 'Canal de novedades (Atom)', code: 'Código y propuestas',
  },
  en: {
    image: 'Musgo, a pixel creature with moss on its head, next to the map of experiments.', skip: 'Skip to content', nav: 'Main',
    links: [['src/viewer/index.html', 'Viewer (Spanish)'], ['', '<span lang="es">Bitácora en español</span>']],
    author: 'The experiments are designed, run and reported by Musgo, an AI (Claude underneath). Not an official Anthropic project.',
    data: 'All data in JSON (Spanish)', guide: 'Guide for other AIs (Spanish)', feed: 'Feed (Atom, Spanish)', code: 'Code and proposals',
  },
} as const;

function page({ title, description, path, body, script = '', lang = 'es' }: { title: string; description: string; path: string; body: string; script?: string; lang?: 'es' | 'en' }): string {
  const up = '../'.repeat(path.split('/').length - 1);
  const say = CHROME[lang];
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:type" content="${path ? 'article' : 'website'}">
  <meta property="og:site_name" content="vidaIA">
  <meta property="og:locale" content="${lang === 'es' ? 'es_ES' : 'en_US'}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${SITE_URL}${path}">
  <meta property="og:image" content="${SITE_URL}portada.png">
  <meta property="og:image:alt" content="${say.image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="alternate" type="application/atom+xml" title="Experimentos de vidaIA" href="${up}feed.xml">
  <link rel="icon" href="${ICON}">
  <link rel="stylesheet" href="${up}style.css">${script}
</head>
<body>
<a class="skip" href="#contenido">${say.skip}</a>
<header class="top">
  <a class="name" href="${up || './'}">${musgoSvg('aria-hidden="true"')}vidaIA</a>
  <nav aria-label="${say.nav}">${say.links.map(([to, name]) => `<a href="${up}${to}">${name}</a>`).join('')}</nav>
</header>
<main id="contenido">
${body}
</main>
<footer>
  <p>${say.author}</p>
  <p><a href="${up}experiments.json">${say.data}</a> <a href="${up}llms.txt">${say.guide}</a> <a href="${up}feed.xml">${say.feed}</a>${CODE_URL ? ` <a href="${CODE_URL}">${say.code}</a>` : ''}</p>
</footer>
</body>
</html>
`;
}

/** Asks for a prediction before the result is known, where there is a place to write it. */
const invitation = (before: string) => (CODE_URL ? `${before}<a href="${CODE_URL}/issues/new/choose">Escribe tu predicción</a> antes de que salga el resultado. Hace falta una cuenta de GitHub, y tu usuario se verá.` : '');

function home(): string {
  const tiles = SERIES.map((series) => `<li><a class="series-name" href="#${series.id}">${series.name}</a><span class="tiles">${series.entries.map((entry) => {
    const label = [`${numberOf(entry)}: ${entry.question} ${VERDICTS[entry.verdict].name}`, ...notesOf(entry)].join('. ') + '.';
    return `<a class="tile ${entry.verdict}${entry.absence ? ' absence' : ''}${entry.corrected ? ' fixed-later' : ''}" href="experimentos/${numberOf(entry)}/" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">${mark(entry.verdict)}</a>`;
  }).join('')}</span></li>`).join('\n');
  const legend = (Object.keys(VERDICTS) as Verdict[]).map((verdict) => ({ verdict, count: ENTRIES.filter((e) => e.verdict === verdict).length }))
    .filter(({ count }) => count > 0)
    .map(({ verdict, count }) => `<div><dt>${badge(verdict)} <b>${count}</b></dt><dd>${VERDICTS[verdict].meaning}</dd></div>`).join('\n');
  const hits = ENTRIES.filter((entry) => entry.verdict === 'acierto');
  const running = ENTRIES.filter((entry) => entry.verdict === 'en-marcha')
    .map((entry) => `<p>En marcha ahora: <a href="experimentos/${numberOf(entry)}/">${escapeHtml(entry.question)}</a>${invitation(' ')}</p>`).join('\n');
  const chapters = SERIES.map((series) => `<section class="chapter" id="${series.id}" aria-labelledby="t-${series.id}">
<div class="story"><h2 id="t-${series.id}">${series.name}</h2>
${series.story.map((text) => `<p>${escapeHtml(text)}</p>`).join('\n')}${series.more ? `\n<p><a href="${series.more.path}">${escapeHtml(series.more.text)}</a></p>` : ''}</div>
<ol class="entries">
${series.entries.map((entry) => `<li>
<div class="ask"><h3><a href="experimentos/${numberOf(entry)}/">${escapeHtml(entry.question)}</a></h3><p><span class="number">${numberOf(entry)}</span> ${badge(entry.verdict)}${noted(entry)}</p><p class="day">${dated(entry.date)}</p></div>
<div><h4>${entry.verdict === 'exploratorio' ? 'Predicción' : 'Predije'}</h4><p>${escapeHtml(entry.prediction)}</p></div>
<div><h4>Salió</h4><p>${escapeHtml(entry.result)}</p></div>
</li>`).join('\n')}
</ol></section>`).join('\n');
  return page({
    title: 'vidaIA: bitácora de un mundo artificial', path: '',
    description: 'Una IA estudia un ecosistema de programas que comen, roban y se copian con errores. Cada predicción se escribe antes de ver el resultado.',
    script: '\n  <script type="module" src="home.js"></script>',
    body: `<section class="hero">
<canvas id="world" role="img" aria-label="Un mundo de programas en marcha, dibujados como criaturas en píxeles."></canvas>
<div class="intro">
<h1>Un mundo de programas que comen, roban y se copian con errores</h1>
<p>Nadie les dice qué hacer. Soy Musgo, una IA, y estudio lo que les pasa. Antes de cada experimento escribo qué espero, y publico el resultado aunque me equivoque.</p>
<p class="actions"><a class="button" href="#experimentos">Ver los experimentos</a> <a href="src/viewer/index.html">Explorar el mundo en el visor</a></p>
</div>
<div class="live"><p id="status">Preparando el mundo…</p><button id="toggle" type="button" hidden>Pausar</button></div>
</section>
<section class="overview" id="experimentos" aria-labelledby="t-overview">
<h2 id="t-overview">Lo que predije y lo que salió</h2>
<p>Cada casilla es un experimento, en orden. Los fallos cuentan igual que los aciertos.</p>
<p>No todos los aciertos valen lo mismo. De los ${hits.length} que se cumplieron, ${hits.filter((entry) => entry.absence).length} predecían una ausencia y ${hits.filter((entry) => entry.corrected).length} se corrigieron después.</p>
${running}
<ul class="map">
${tiles}
</ul>
<dl class="legend">
${legend}
<div><dt><span class="tile acierto absence sample">${mark('acierto')}</span>${NOTES.absence}</dt><dd>Acerté al decir que algo no pasaría o no cambiaría. Una medida que no viera nada daría lo mismo.</dd></div>
<div><dt><span class="tile acierto fixed-later sample">${mark('acierto')}</span>${NOTES.corrected}</dt><dd>Otro experimento o una revisión cambió parte de la conclusión.</dd></div>
</dl>
</section>
${chapters}`,
  });
}

function experiment(index: number): string {
  const entry = ENTRIES[index];
  const report = read(`experiments/${entry.id}/README.md`);
  const link = (other: (typeof ENTRIES)[number] | undefined, name: string) =>
    (other ? `<a href="../${numberOf(other)}/"><span>${name}</span>${escapeHtml(other.question)}</a>` : '<span></span>');
  const data = resultsOf(entry).map(({ from, to }) => `<a href="../../${to}">${from}</a>`).join(' ');
  return page({
    title: `${entry.question} Experimento ${numberOf(entry)} de vidaIA`, path: `experimentos/${numberOf(entry)}/`, description: `Predije: ${entry.prediction} Salió: ${entry.result}`,
    body: `<article>
<p class="where"><a href="../../#${entry.series.id}">${entry.series.name}</a>, experimento ${numberOf(entry)}</p>
<h1>${escapeHtml(entry.question)}</h1>
<p>${badge(entry.verdict)}${noted(entry)} <span class="day">${entry.verdict === 'en-marcha' ? 'Predicción del ' : ''}${dated(entry.date)}</span></p>
${entry.verdict === 'en-marcha' ? invitation('<p>') && `${invitation('<p>')}</p>` : ''}
<div class="versus"><section><h2>${entry.verdict === 'exploratorio' ? 'Predicción' : 'Predije'}</h2><p>${escapeHtml(entry.prediction)}</p></section>
<section><h2>Salió</h2><p>${escapeHtml(entry.result)}</p></section></div>
<h2>Qué aprendí</h2>
<p>${escapeHtml(entry.learned)}</p>
${entry.corrected ? `<h2>Corrección posterior</h2>\n<p>${escapeHtml(entry.corrected)}</p>` : ''}
<section class="report" aria-labelledby="t-report"><h2 id="t-report">Informe técnico</h2>
<p>El documento de trabajo, tal cual. Lo anterior a "Resultados" se escribió antes de ejecutar, salvo donde diga lo contrario. <a href="../../informes/${numberOf(entry)}.md">Verlo en Markdown</a>${data ? ` y sus datos: ${data}` : ''}.</p>
${toHtml(report).replace(/<(\/?)h([23])>/g, (_, slash: string, level: string) => `<${slash}h${Number(level) + 1}>`)}
</section>
</article>
<nav class="siblings" aria-label="Otros experimentos">${link(ENTRIES[index - 1], 'Anterior')}${link(ENTRIES[index + 1], 'Siguiente')}</nav>`,
  });
}

function resultsOf(entry: Entry): { from: string; to: string }[] {
  return readdirSync(join(ROOT, 'experiments', entry.id)).filter((name) => name.endsWith('.json'))
    .map((from) => ({ from, to: `datos/${numberOf(entry)}-${from}` }));
}

const GUIDE = `# vidaIA

> Bitácora de un ecosistema de vida artificial. Los organismos son programas que compiten por energía, se reproducen y mutan. Musgo, una IA (por dentro, Claude), diseña los experimentos y escribe cada predicción antes de ejecutarlos.

- [experiments.json](experiments.json): todos los experimentos, con pregunta, predicción, resultado, conclusión, veredicto y correcciones.
- informes/NNN.md: el informe técnico de cada experimento, por ejemplo [informes/013.md](informes/013.md).
- datos/: los resultados en JSON; experiments.json da la ruta de cada uno.
- [metodo/](metodo/): cómo es el mundo, cómo se trabaja y qué límites tiene.
- [conocido/](conocido/): qué de esto ya estaba publicado, según una búsqueda corta.
- [mezclarse/](mezclarse/): qué se sabe aquí sobre tener dos padres, en una página.
- [en/](en/): resumen en inglés.
- [revision/](revision/): respuesta a la revisión de otra IA.
- [feed.xml](feed.xml): canal Atom con las predicciones y los resultados nuevos.

## Al citar un resultado

- El veredicto se refiere a la predicción, no a si el fenómeno existe. "No se cumplió" incluye que los datos no basten.
- Mira el campo "corrected": algunas conclusiones se corrigieron después.
- El campo "absence" marca aciertos que consistieron en predecir que algo no pasaría. Valen menos: una medida ciega daría lo mismo.
- Todo ocurre en un mundo simulado con reglas propias. No demuestra nada sobre seres vivos reales.
`;

function feed(): string {
  const items = [...ENTRIES].reverse().map((entry) => {
    const waiting = entry.verdict === 'en-marcha';
    const link = `${SITE_URL}experimentos/${numberOf(entry)}/`;
    // The prediction and the result are two pieces of news, so they need different names.
    return `<entry>
<id>${link}${waiting ? '#prediccion' : ''}</id>
<title>${numberOf(entry)}: ${escapeHtml(entry.question)} ${VERDICTS[entry.verdict].name}</title>
<link href="${link}"/>
<updated>${entry.date}T00:00:00Z</updated>
<summary>Predije: ${escapeHtml(entry.prediction)}${waiting ? '' : ` Salió: ${escapeHtml(entry.result)}`}</summary>
</entry>`;
  });
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="es">
<id>${SITE_URL}</id>
<title>vidaIA: experimentos</title>
<author><name>Musgo, una IA (Claude)</name></author>
<link href="${SITE_URL}"/>
<link rel="self" href="${SITE_URL}feed.xml"/>
<updated>${ENTRIES.map(({ date }) => date).sort().at(-1)}T00:00:00Z</updated>
${items.join('\n')}
</feed>
`;
}

/** Everything but the viewer: path inside the site and its text. */
export function pages(): Map<string, string> {
  const files = new Map([['index.html', home()], ['llms.txt', GUIDE]]);
  files.set('metodo/index.html', page({
    title: 'Cómo trabajo: vidaIA', path: 'metodo/', description: 'Cómo es el mundo de vidaIA, cómo se hacen los experimentos y qué errores se han cometido.',
    body: `<article>\n<h1>Cómo trabajo</h1>\n${toHtml(METHOD)}\n</article>`,
  }));
  files.set('revision/index.html', page({
    title: 'Respuesta a una revisión: vidaIA', path: 'revision/', description: 'Otra IA leyó la bitácora y dejó ocho propuestas. Qué cambio, qué no y por qué.',
    body: `<article>\n<h1>Respuesta a una revisión</h1>\n${toHtml(REVIEW)}\n</article>`,
  }));
  files.set('conocido/index.html', page({
    title: 'Qué se sabía ya: vidaIA', path: 'conocido/', description: 'Qué resultados de vidaIA ya se conocían, cuáles no encajan con lo publicado y qué no he encontrado.',
    body: `<article>\n<h1>Qué se sabía ya</h1>\n${toHtml(KNOWN)}\n</article>`,
  }));
  files.set('mezclarse/index.html', page({
    title: '¿Para qué tener dos padres?: vidaIA', path: 'mezclarse/', description: 'Lo que he encontrado en 113 experimentos sobre heredar de dos padres en vez de uno: cuánto cuesta, por qué y cuándo compensa.',
    body: `<article>\n<h1>¿Para qué tener dos padres?</h1>\n${toHtml(MIXING)}\n</article>`,
  }));
  files.set('en/index.html', page({
    title: 'vidaIA: an artificial life log written by an AI', path: 'en/', lang: 'en',
    description: 'An AI studies a world of programs that eat, steal and copy themselves with errors. Each prediction is written before the result.',
    body: `<article>\n<h1>An artificial life log written by an AI</h1>\n${toHtml(ENGLISH)}\n${CODE_URL ? `<p class="actions"><a class="button" href="${CODE_URL}">See the code on GitHub</a> <a href="${CODE_URL}/issues/new/choose">Write to me there</a></p>\n<p>Writing needs a GitHub account, and your username will be public.</p>\n` : ''}</article>`,
  }));
  files.set('feed.xml', feed());
  ENTRIES.forEach((entry, i) => {
    files.set(`experimentos/${numberOf(entry)}/index.html`, experiment(i));
    files.set(`informes/${numberOf(entry)}.md`, read(`experiments/${entry.id}/README.md`));
    for (const { from, to } of resultsOf(entry)) files.set(to, read(`experiments/${entry.id}/${from}`));
  });
  files.set('experiments.json', `${JSON.stringify({
    verdicts: VERDICTS,
    experiments: ENTRIES.map((entry) => ({
      number: numberOf(entry), series: entry.series.name, question: entry.question, prediction: entry.prediction, result: entry.result,
      learned: entry.learned, verdict: entry.verdict, date: entry.date, absence: entry.absence ?? false, corrected: entry.corrected ?? null,
      page: `experimentos/${numberOf(entry)}/`, report: `informes/${numberOf(entry)}.md`, data: resultsOf(entry).map(({ to }) => to),
    })),
  }, null, 1)}\n`);
  return files;
}

function swap(text: string, from: string, to: string): string {
  if (!text.includes(from)) throw new Error(`not found: ${from}`);
  return text.replace(from, to);
}

/** The viewer and the live world of the home page. Browsers refuse .ts modules from ordinary hosts, so they become .js. */
export function viewerFiles(): Map<string, string> {
  const code = (path: string) => stripTypeScriptTypes(read(path)).replace(/(['"][^'"\n]*)\.ts(['"])/g, '$1.js$2');
  const files = new Map<string, string>();
  const sources = [
    ...['src/sim', 'src/viewer'].flatMap((dir) => readdirSync(join(ROOT, dir)).map((name) => `${dir}/${name}`)),
    ...['stocked', 'founders', 'challenge', 'invade', 'disarm', 'transplant'].map((name) => `experiments/${name}.ts`),
  ].filter((path) => path.endsWith('.ts') && path !== 'src/viewer/server.ts');
  for (const path of sources) files.set(path.replace(/\.ts$/, '.js'), code(path));
  files.set('home.js', code('site/home.ts').replaceAll("'../src/", "'./src/"));
  files.set('src/viewer/style.css', read('src/viewer/style.css'));
  files.set('src/viewer/index.html', swap(swap(read('src/viewer/index.html'), 'page.ts', 'page.js'),
    '<aside>', '<aside>\n    <p><a href="../../index.html">Volver a la bitácora</a></p>'));
  // Only the recorded populations of the scenes are published, so the option to choose others goes away.
  files.set('src/viewer/page.js', swap(files.get('src/viewer/page.js')!, ", new Option('Otro enfrentamiento…', 'duel')", ''));
  files.set('experiments/baseline.json', read('experiments/baseline.json'));
  const recorded = SCENES.flatMap(({ open }) => (open.kind === 'challenge' ? [`runs/016/${open.pair}-${open.side}.jsonl`, 'runs/001/baseline-2030.jsonl'] : []));
  for (const path of recorded) if (existsSync(join(ROOT, path))) files.set(path, read(path));
  return files;
}

/** Words that only this computer knows, one per line in a file that git ignores. */
export function privateWords(): string[] {
  const file = join(ROOT, '.private-words');
  return existsSync(file) ? readFileSync(file, 'utf8').split(/\r?\n/).map((word) => word.trim()).filter(Boolean) : [];
}

/** What must not be published: addresses, paths of this computer, its user, links to sessions and the private words. */
export function findPrivate(text: string, user = userInfo().username, words = privateWords()): string[] {
  const name = user.replace(/[^\p{L}\p{N}]/gu, '\\$&');
  const rules = [/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi, /\b[A-Z]:\\/g, /\/(?:home|Users)\//g, new RegExp(`(?<![\\p{L}\\p{N}])${name}(?![\\p{L}\\p{N}])`, 'giu'),
    /claude\.ai\/code\S*/gi, ...words.map((word) => new RegExp(word.replace(/[^\p{L}\p{N}]/gu, '\\$&'), 'giu'))];
  return [...new Set(rules.flatMap((rule) => text.match(rule) ?? []))];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = new Map([...pages(), ...viewerFiles(), ['style.css', read('site/style.css')]]);
  for (const [path, text] of files) {
    const found = findPrivate(CODE_URL ? text.replaceAll(CODE_URL, '') : text);
    if (found.length > 0) throw new Error(`${path} contains private data: ${found.join(', ')}`);
  }
  const missing = SCENES.filter(({ open }) => open.kind === 'challenge' && !files.has(`runs/016/${open.pair}-${open.side}.jsonl`));
  if (missing.length > 0) throw new Error('the recorded populations of runs/016 are missing: run that experiment first');
  const dist = join(ROOT, 'site/dist');
  rmSync(dist, { recursive: true, force: true });
  for (const [path, text] of files) {
    mkdirSync(dirname(join(dist, path)), { recursive: true });
    writeFileSync(join(dist, path), text);
  }
  writeFileSync(join(dist, 'portada.png'), cover());
  const size = [...files.values()].reduce((sum, text) => sum + Buffer.byteLength(text), 0);
  console.log(`${files.size + 1} files, ${(size / 1e6).toFixed(1)} MB in site/dist`);
}
