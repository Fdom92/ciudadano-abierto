#!/usr/bin/env node
/** Sirve dist/site en http://localhost:4300 para probar el build de GitHub Pages (incluido el service worker). */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const SITE = new URL('../dist/site', import.meta.url).pathname;
const PORT = Number(process.env.PORT ?? 4300);
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
};

if (!existsSync(SITE)) {
  console.error('No existe dist/site. Ejecuta antes: npm run build:pages');
  process.exit(1);
}

createServer((req, res) => {
  const ruta = normalize(decodeURIComponent((req.url ?? '/').split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  let fichero = join(SITE, ruta);
  if (existsSync(fichero) && statSync(fichero).isDirectory()) fichero = join(fichero, 'index.html');
  if (!fichero.startsWith(SITE) || !existsSync(fichero)) {
    res.writeHead(404, { 'content-type': TIPOS['.html'] });
    createReadStream(join(SITE, '404.html')).pipe(res);
    return;
  }
  res.writeHead(200, { 'content-type': TIPOS[extname(fichero)] ?? 'application/octet-stream' });
  createReadStream(fichero).pipe(res);
}).listen(PORT, () => console.log(`Ciudadano Abierto en http://localhost:${PORT}/`));
