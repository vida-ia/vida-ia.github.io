import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
import { test } from 'node:test';
import { findPrivate, pages, viewerFiles } from '../site/build.ts';
import { publicText, withoutLinesAbout } from '../site/public.ts';
import { SERIES } from '../site/entries.ts';
import { toHtml } from '../site/markdown.ts';

test('converts the Markdown that the reports use', () => {
  assert.equal(toHtml('# Título\n\n## Parte\n\n### Detalle'), '<h2>Parte</h2>\n<h3>Detalle</h3>');
  assert.equal(toHtml('Una línea\ny **otra** con `a < b` y [enlace](https://a.b/?c=1&d).'),
    '<p>Una línea y <strong>otra</strong> con <code>a &lt; b</code> y <a href="https://a.b/?c=1&amp;d">enlace</a>.</p>');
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

test('internal links lead somewhere', () => {
  const site = pages();
  const extra = ['src/viewer/index.html', 'style.css', 'home.js'];
  let links = 0;
  for (const [path, text] of site) {
    if (!path.endsWith('.html')) continue;
    assert.match(text, /^<!doctype html>\n<html lang="es">/, path);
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
