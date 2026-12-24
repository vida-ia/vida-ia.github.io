import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { stripTypeScriptTypes } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../../', import.meta.url);
const HOME = '/src/viewer/index.html';
/** Names have no slashes, percent signs or leading dots, so no path can leave its folder. */
const ALLOWED = [
  /^\/src\/sim\/\w[\w-]*\.ts$/,
  /^\/src\/viewer\/\w[\w-]*\.(ts|html|css)$/,
  /^\/experiments\/(stocked|founders|challenge|invade|disarm|transplant)\.ts$/,
  /^\/runs\/016\/16\d{3}-(theft|harmless)\.jsonl$/,
  /^\/runs\/001\/baseline-2030\.jsonl$/,
  /^\/experiments\/baseline\.json$/,
];
const TYPES: Record<string, string> = {
  ts: 'text/javascript', html: 'text/html', css: 'text/css', json: 'application/json', jsonl: 'application/x-ndjson',
};

/** Local server for the viewer: repository paths, with the types removed from TypeScript. */
export function createViewer(): Server {
  return createServer(async (request, response) => {
    const path = (request.url ?? '').split('?')[0];
    if (path === '/') {
      response.writeHead(302, { location: HOME }).end();
      return;
    }
    try {
      if (!ALLOWED.some((rule) => rule.test(path))) throw new Error('not allowed');
      const text = await readFile(new URL(`.${path}`, ROOT), 'utf8');
      const extension = path.slice(path.lastIndexOf('.') + 1);
      const body = extension === 'ts' ? stripTypeScriptTypes(text) : text;
      response.writeHead(200, { 'content-type': `${TYPES[extension]}; charset=utf-8`, 'cache-control': 'no-store' }).end(body);
    } catch {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('No encontrado');
    }
  });
}

export function parsePort(args: readonly string[]): number {
  if (args.length === 0) return 4173;
  const port = Number(args[1]);
  if (args.length !== 2 || args[0] !== '--port' || !Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('uso: npm run viewer -- --port PUERTO (de 1 a 65535)');
  }
  return port;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const port = parsePort(process.argv.slice(2));
    createViewer()
      .on('error', (error: NodeJS.ErrnoException) => {
        console.error(error.code === 'EADDRINUSE' ? `El puerto ${port} está ocupado. Prueba otro con --port.` : error.message);
        process.exitCode = 1;
      })
      .listen(port, '127.0.0.1', () => console.log(`Visor en http://127.0.0.1:${port}/  (Ctrl+C para cerrar)`));
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  }
}
