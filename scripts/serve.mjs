import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const host = '127.0.0.1';
const port = Number(process.argv[2] ?? 4177);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Masukkan port 1–65535, misalnya npm run dev -- 4178.');
}
const root = fileURLToPath(new URL('../', import.meta.url));
const appFiles = new Map([
  ['/index.html', 'text/html; charset=utf-8'],
  ['/styles.css', 'text/css; charset=utf-8'],
  ['/app.js', 'text/javascript; charset=utf-8'],
  ['/model.js', 'text/javascript; charset=utf-8'],
  ['/sw.js', 'text/javascript; charset=utf-8'],
  ['/manifest.webmanifest', 'application/manifest+json; charset=utf-8'],
]);
const imageTypes = { png: 'image/png', webp: 'image/webp' };

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const pathname = request.url?.split('?', 1)[0];
  const page = pathname === '/' ? '/index.html' : pathname;
  const asset = page.match(/^\/assets\/[a-z0-9-]+\.(png|webp)$/);
  const contentType = appFiles.get(page) ?? (asset ? imageTypes[asset[1]] : null);
  if (!contentType) {
    response.writeHead(404).end('File tidak ditemukan.');
    return;
  }

  try {
    const content = await readFile(resolve(root, '.' + page));
    response.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': content.length,
      'Cache-Control': 'no-cache',
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end('File tidak bisa dibuka.');
  }
});

server.listen(port, host, () => {
  console.log(`Preview Sela: http://${host}:${port}/`);
});
