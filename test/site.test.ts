import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix } from 'node:path';
import { test } from 'node:test';
import { SITE_URL, findPrivate, pages, viewerFiles } from '../site/build.ts';
import { cover } from '../site/cover.ts';
import { musgo } from '../site/musgo.ts';
import { png } from '../site/png.ts';
import { publicText, withoutLinesAbout } from '../site/public.ts';
import { SERIES } from '../site/entries.ts';
import { toHtml } from '../site/markdown.ts';

test('converts the Markdown that the reports use', () => {
  assert.equal(toHtml('# Título\n\n## Parte\n\n### Detalle'), '<h2>Parte</h2>\n<h3>Detalle</h3>');
  assert.equal(toHtml('Una línea\ny **otra** con `a < b` y [enlace](https://a.b/?c=1&d).'),
    '<p>Una línea y <strong>otra</strong> con <code>a &lt; b</code> y <a href="https://a.b/?c=1&amp;d">enlace</a>.</p>');
  assert.equal(toHtml('[aqu\u00ed](../otra/)'), '<p><a href="../otra/">aqu\u00ed</a></p>');
  assert.equal(toHtml('[013](../experimentos/013/)'), '<p><a href="../experimentos/013/">013</a></p>');
  assert.equal(toHtml('- uno\n- **dos:** 3 * 4'), '<ul>\n<li>uno</li>\n<li><strong>dos:</strong> 3 * 4</li>\n</ul>');
  assert.equal(toHtml('1. uno\n2. dos'), '<ol>\n<li>uno</li>\n<li>dos</li>\n</ol>');
  assert.equal(toHtml('```sh\na && b\n\n# c\n```'), '<pre tabindex="0"><code>a &amp;&amp; b\n\n# c</code></pre>');
  assert.equal(toHtml('| A | B |\n|---|---|\n| `x` | 2 |'),
    '<div class="table" tabindex="0"><table>\n<thead><tr><th scope="col">A</th><th scope="col">B</th></tr></thead>\n<tbody>\n<tr><td><code>x</code></td><td>2</td></tr>\n</tbody></table></div>');
  assert.equal(toHtml('`**no**` y **`sí`**'), '<p><code>**no**</code> y <strong><code>sí</code></strong></p>');
});

test('escapes HTML and refuses what it does not know', () => {
  assert.equal(toHtml('<script>"&'), '<p>&lt;script&gt;&quot;&amp;</p>');
  for (const text of ['![foto](a.png)', '> cita', '- uno\n  - dos', '**sin cerrar', '```\nsin cerrar', '[a](javascript:alert)', '#### cuatro', '`sin cerrar']) {
    assert.throws(() => toHtml(text), /Markdown/, text);
  }
});

test('every experiment has its summary, once and in order', () => {
  const folders = readdirSync(new URL('../experiments', import.meta.url)).filter((name) => /^\d{3}-/.test(name));
  assert.deepEqual(SERIES.flatMap((s) => s.entries.map((e) => e.id)), folders);
  for (const { id, verdict } of SERIES.flatMap((s) => s.entries)) {
    const report = readFileSync(new URL(`../experiments/${id}/README.md`, import.meta.url), 'utf8');
    assert.equal(verdict === 'en-marcha', !report.includes('\n## Resultados'), id);
  }
});

test('the map shows what a plain count of hits would hide', () => {
  const html = pages().get('index.html')!;
  const entries = SERIES.flatMap((s) => s.entries);
  const tiles = [...html.matchAll(/<a class="tile ([^"]+)"[^>]*aria-label="([^"]+)"/g)];
  assert.equal(tiles.length, entries.length);
  entries.forEach((entry, i) => {
    const [, classes, label] = tiles[i];
    assert.equal(classes.includes('fixed-later'), Boolean(entry.corrected), entry.id);
    assert.equal(label.includes('Corregido después'), Boolean(entry.corrected), entry.id);
    assert.equal(classes.includes('absence'), Boolean(entry.absence), entry.id);
    assert.equal(label.includes('Predecía una ausencia'), Boolean(entry.absence), entry.id);
    if (entry.absence) assert.equal(entry.verdict, 'acierto', entry.id);
  });
  const hits = entries.filter((e) => e.verdict === 'acierto');
  assert.ok(html.includes(`De los ${hits.length} que se cumplieron, ${hits.filter((e) => e.absence).length} predecían una ausencia y ${hits.filter((e) => e.corrected).length} se corrigieron después`));
});

test('every experiment has a day, and they are in order', () => {
  const days = SERIES.flatMap((s) => s.entries.map((e) => e.date));
  for (const day of days) assert.match(day, /^2026-\d\d-\d\d$|^202[7-9]-\d\d-\d\d$/);
  assert.deepEqual(days, [...days].sort());
  assert.match(pages().get('experimentos/049/index.html')!, /<time datetime="2026-12-24">24 dic 2026<\/time>/);
});

test('the feed has every experiment, newest first, and changes when a result arrives', () => {
  const feed = pages().get('feed.xml')!;
  const ids = [...feed.matchAll(/<entry>\s*<id>([^<]+)<\/id>/g)].map(([, id]) => id);
  const entries = SERIES.flatMap((s) => s.entries).reverse();
  assert.deepEqual(ids, entries.map((e) => `${SITE_URL}experimentos/${e.id.slice(0, 3)}/${e.verdict === 'en-marcha' ? '#prediccion' : ''}`));
  assert.equal(new Set(ids).size, ids.length);
  assert.doesNotMatch(feed.replace(/&(amp|lt|gt|quot);/g, ''), /&/);
});

test('every page can be shared', () => {
  for (const [path, text] of pages()) {
    if (!path.endsWith('.html')) continue;
    for (const name of ['og:title', 'og:description', 'og:url', 'og:image']) assert.match(text, new RegExp(`<meta property="${name}" content="[^"]+">`), `${path} ${name}`);
    assert.ok(text.includes(`content="${SITE_URL}${path.replace(/index\.html$/, '')}"`), path);
  }
  const image = cover();
  assert.equal(image.subarray(1, 4).toString(), 'PNG');
  assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1200, 630]);
});

test('Musgo is on every page, in the tab and in the header', () => {
  for (const [path, text] of pages()) {
    if (!path.endsWith('.html')) continue;
    assert.match(text, /<link rel="icon" href="data:image\/svg\+xml,%3Csvg[^"]+">/, path);
    assert.match(text, /<a class="name"[^>]*><svg viewBox="0 0 16 16"/, path);
  }
});

test('the profile picture is the drawing of the site', () => {
  const grid = musgo();
  const picture = png(1024, 1024, (x, y) => grid[y >> 5][x >> 5] ?? 0x10181a);
  assert.ok(picture.equals(readFileSync(new URL('../art/musgo.png', import.meta.url))));
});

test('the author has a name and says it is an AI', () => {
  const site = pages();
  assert.match(site.get('index.html')!, /Soy Musgo, una IA/);
  assert.match(site.get('en/index.html')!, /I am Musgo, an AI/);
  for (const [path, text] of site) if (path.endsWith('.html')) assert.match(text, /Musgo, (una IA|an AI)[^<]*Claude/, path);
});

test('the fingerprint in the English page is the one of this simulation', () => {
  const out = mkdtempSync(join(tmpdir(), 'vidaia-'));
  try {
    // The same command that the page gives.
    execFileSync(process.execPath, ['src/cli.ts', 'run', '--config', 'experiments/baseline.json', '--seed', '1', '--ticks', '5000', '--out', join(out, 'check')], { cwd: new URL('..', import.meta.url) });
    const hash = createHash('sha256').update(readFileSync(join(out, 'check', 'organisms.jsonl'))).digest('hex');
    assert.ok(pages().get('en/index.html')!.includes(hash), hash);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('internal links lead somewhere', () => {
  const site = pages();
  const extra = ['src/viewer/index.html', 'style.css', 'home.js'];
  let links = 0;
  for (const [path, text] of site) {
    if (!path.endsWith('.html')) continue;
    assert.ok(text.startsWith(`<!doctype html>\n<html lang="${path.startsWith('en/') ? 'en' : 'es'}">`), path);
    for (const [, target] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?|data):/.test(target)) continue;
      assert.doesNotMatch(target, /^\//, `${path}: the site may live in a subfolder`);
      const [file, hash] = target.split('#');
      let found = file === '' ? path : posix.join(posix.dirname(path), file);
      if (file.endsWith('/') || found === '.') found = posix.join(found, 'index.html');
      assert.ok(site.has(found) || extra.includes(found), `${path} -> ${target}`);
      if (hash) assert.ok(site.get(found)!.includes(`id="${hash}"`), `${path} -> ${target}`);
      links++;
    }
  }
  assert.ok(links > 200);
  const data = JSON.parse(site.get('experiments.json')!);
  assert.equal(data.experiments.length, SERIES.flatMap((s) => s.entries).length);
});

test('nothing private is published', () => {
  assert.deepEqual(findPrivate('Escribe a ana@example.com o mira C:\\Users\\ana y /home/ana/x', 'ana'),
    ['ana@example.com', 'C:\\', '/home/', 'ana']);
  assert.deepEqual(findPrivate('Una manzana en @media', 'ana'), []);
  assert.deepEqual(findPrivate('Lo hizo ACME.Corp en claude.ai/code/session_1', 'ana', ['acme.corp']), ['claude.ai/code/session_1', 'ACME.Corp']);
  for (const [path, text] of pages()) assert.deepEqual(findPrivate(text), [], path);
});

test('the viewer is published as plain JavaScript that finds its files', () => {
  const files = viewerFiles();
  for (const [path, text] of files) {
    assert.doesNotMatch(path, /\.ts$/);
    assert.deepEqual(findPrivate(text), [], path);
    for (const [, target] of text.matchAll(/(?:from |import |URL\()'(\.[^']+)'/g)) {
      const found = posix.join(posix.dirname(path), target);
      assert.ok(files.has(found) || target.startsWith('../../runs/'), `${path} -> ${target}`);
    }
    assert.doesNotMatch(text, /fetch\('\//, path);
  }
  assert.ok(files.has('src/viewer/page.js') && files.has('home.js') && files.has('experiments/baseline.json'));
  if (existsSync(new URL('../runs/016/16026-theft.jsonl', import.meta.url))) assert.ok(files.has('runs/016/16026-theft.jsonl'));
});

test('the public copy does not name the owner', () => {
  assert.equal(publicText('Aprobada por Ana. Ana decide: Ana sí, Anabel no.\n- Ana manda\nAna calla', ['Ana']),
    'Aprobada por la persona responsable. La persona responsable decide: la persona responsable sí, Anabel no.\n- La persona responsable manda\nLa persona responsable calla');
});

test('the public copy does not point to files it leaves out', () => {
  assert.equal(withoutLinesAbout('- Diario: `A.md`\n- Diseño: `docs/b.md`\n\nFin\n', ['A.md']), '- Diseño: `docs/b.md`\n\nFin\n');
});
