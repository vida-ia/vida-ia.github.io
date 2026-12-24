/** Usage: git ls-files | public.ts FOLDER. Writes a copy of the project fit to be public: without the owner's name or private notes. */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { userInfo } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findPrivate, privateWords } from './build.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
/** Instructions and notes between the owner and Claude, some about the owner's computer and hours. */
const LEFT_OUT = ['CLAUDE.md', 'DIARY.md', 'docs/superpowers/plans/', 'docs/superpowers/specs/2026-12-23-bitacora-design.md'];
const leftOut = (path: string) => LEFT_OUT.some((out) => (out.endsWith('/') ? path.startsWith(out) : path === out));

export function withoutLinesAbout(text: string, paths: readonly string[]): string {
  return text.split('\n').filter((line) => !paths.some((path) => line.includes(path))).join('\n');
}

/** Puts a neutral description where the owner is named. */
export function publicText(text: string, names = [userInfo().username]): string {
  return names.reduce((result, name) => result.replace(
    new RegExp(`(^(?:[-*#] |\\d+\\. )?|[.!?] |)(?<![\\p{L}\\p{N}])${name}(?![\\p{L}\\p{N}])`, 'gmu'),
    (_, start: string, at: number, whole: string) => `${start}${start || at === 0 || whole[at - 1] === '\n' ? 'La' : 'la'} persona responsable`,
  ), text);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw new Error('usage: git ls-files | public.ts FOLDER');
  if (privateWords().length === 0) throw new Error('.private-words is missing or empty, so nothing can be checked');
  const out = resolve(process.argv[2]);
  if (existsSync(out) && readdirSync(out).some((name) => name !== '.git')) throw new Error(`${out} is not empty`);
  const paths = readFileSync(0, 'utf8').split('\n').map((path) => path.trim()).filter((path) => path && !leftOut(path));
  const files = paths.map((path): [string, string] => {
    const text = readFileSync(join(ROOT, path), 'utf8');
    return [path, publicText(path.endsWith('.md') ? withoutLinesAbout(text, LEFT_OUT) : text)];
  });
  // This check and its tests need made-up addresses and paths.
  const problems = files.flatMap(([path, text]) => {
    const allowed = ['test/site.test.ts', 'site/public.ts'].includes(path) ? /@example\.com|^C:\\$|^\/(home|Users)\/$|^claude\.ai\/code\/session_1/
      : path === 'site/publish.sh' ? /^(vidaia@example\.invalid|noreply@anthropic\.com)$/ : null;
    return findPrivate(`${path}\n${text}`).filter((found) => !allowed?.test(found)).map((found) => `${path}: ${found}`);
  });
  if (problems.length > 0) throw new Error(`private data in the public copy:\n${problems.join('\n')}`);
  for (const [path, text] of files) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), text);
  }
  console.log(`${files.length} files in ${out}`);
}
