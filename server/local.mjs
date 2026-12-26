import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { createServer as createVite } from 'vite';
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
};
export async function serve(port = 4178) {
  const vite = await createVite({
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
  });
  const { Rooms } = await vite.ssrLoadModule('/server/rooms.ts');
  const rooms = new Rooms();
  await vite.close();
  const html = (await readFile('dist/index.html', 'utf8')).replace(
    '<head>',
    '<head><meta name="duel-server" content="local">',
  );
  const http = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const host = '127.0.0.1:' + http.address().port;
    if (req.headers.host !== host) {
      res.writeHead(403).end();
      return;
    }
    const path = req.url.split('?')[0];
    if (path === '/duel' && req.method === 'POST') {
      res.setHeader('Content-Type', 'application/json');
      if (req.headers.origin !== 'http://' + host || req.headers['content-type'] !== 'application/json') {
        res.writeHead(403).end();
        return;
      }
      try {
        let body = '';
        for await (const part of req) {
          body += part;
          if (body.length > 2048) throw Error('Lệnh quá dài.');
        }
        const data = rooms.request(JSON.parse(body), Date.now());
        res.end(JSON.stringify(data));
      } catch (e) {
        res.writeHead(400).end(JSON.stringify({ error: e.message }));
      }
      return;
    }
    if (req.method !== 'GET') {
      res.writeHead(405).end();
      return;
    }
    if (path === '/' || path === '/index.html') {
      res.setHeader('Content-Type', mime['.html']);
      res.end(html);
      return;
    }
    const type = mime[extname(path)];
    if (!type || !/^\/[a-zA-Z0-9._/-]+$/.test(path) || path.includes('..')) {
      res.writeHead(404).end();
      return;
    }
    try {
      const data = await readFile(resolve('dist', '.' + path));
      res.setHeader('Content-Type', type);
      res.end(data);
    } catch {
      res.writeHead(404).end();
    }
  });
  const clock = setInterval(() => rooms.advance(Date.now()), 1000 / 30);
  http.on('close', () => clearInterval(clock));
  await new Promise((ok, fail) => {
    http.once('error', fail);
    http.listen(port, '127.0.0.1', ok);
  });
  return http;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const http = await serve();
  console.log('Hội Làng 1v1 • http://127.0.0.1:' + http.address().port);
}
