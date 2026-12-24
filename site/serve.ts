/** Usage: serve.ts [PORT]. Shows site/dist on this computer only. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';

const TYPES: Record<string, string> = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.jsonl': 'application/x-ndjson', '.md': 'text/markdown', '.txt': 'text/plain',
};
const port = Number(process.argv[2] ?? 4174);

createServer(async (request, response) => {
  // Names have no "..", so no path can leave the folder.
  const path = (request.url ?? '/').split('?')[0].replace(/\/$/, '/index.html');
  try {
    if (!/^(\/\w[\w-]*(\.\w+)*)+$/.test(path)) throw new Error('not allowed');
    const body = await readFile(new URL(`./dist${path}`, import.meta.url));
    response.writeHead(200, { 'content-type': `${TYPES[extname(path)] ?? 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store' }).end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('No encontrado');
  }
}).listen(port, '127.0.0.1', () => console.log(`Bitácora en http://127.0.0.1:${port}/  (Ctrl+C para cerrar)`));
