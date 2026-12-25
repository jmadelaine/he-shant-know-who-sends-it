// Tiny static server: ES modules won't load from file:// URLs.
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

const root = import.meta.dirname;
const port = Number(process.env.PORT) || 1843; // the year A Christmas Carol was published
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

/** Folder contents, read afresh on every page load. */
async function list(folder, type) {
  const files = await readdir(join(root, folder)).catch(() => []);
  return files.filter((f) => !f.startsWith('.') && types[extname(f).toLowerCase()]?.startsWith(type)).sort();
}

const lists = {
  '/items.json': () => list('item-source', 'image/'),
  '/scenes.json': () => list('scenes', 'text/javascript'),
};

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (Object.hasOwn(lists, pathname)) {
      const body = JSON.stringify(await lists[pathname]());
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-cache' }).end(body);
      return;
    }
    const file = normalize(join(root, pathname === '/' ? 'index.html' : decodeURIComponent(pathname)));
    const type = types[extname(file).toLowerCase()];
    if (!file.startsWith(root + sep) || !type) throw new Error('not served');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache' }).end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Bah, humbug: http://localhost:${port}`));
