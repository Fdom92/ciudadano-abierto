#!/usr/bin/env node
/**
 * Build conjunto para GitHub Pages: compila todas las apps y las reúne en dist/site/<app>/,
 * con los datos una sola vez en dist/site/datos/, y añade a cada app su manifiesto y su service worker (PWA).
 *
 * Uso: node scripts/build-pages.mjs [--skip-build]
 * Las apps usan rutas con «#» y base relativa («./»), así que funcionan en cualquier subcarpeta
 * (por ejemplo, https://<usuario>.github.io/<repositorio>/portal/).
 */
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SITE = join(ROOT, 'dist/site');
/** Apps web (las que tienen index.html); el servidor MCP no se publica en Pages. */
const APPS = readdirSync(join(ROOT, 'apps')).filter((a) => existsSync(join(ROOT, 'apps', a, 'src/index.html')));
/** Ficheros de `datos/` que cada app guarda al instalarse para funcionar sin conexión (el resto, al usarse). */
const DATOS_APP = {
  'observatorio-espana': [
    'historico',
    'vivienda',
    'calidad',
    'contrastes',
    'auditoria',
    'programas',
    'compromisos',
    'cuentas',
    'detalle-gasto',
    'verificaciones',
    'percepcion',
  ],
  'observatorio-municipal': ['territorios', 'paro-municipal', 'deuda-municipal', 'renta-municipal'],
  'mi-poder-adquisitivo': ['historico'],
};
const CON_DATOS = Object.keys(DATOS_APP);

if (!process.argv.includes('--skip-build')) {
  execSync('npx nx run-many -t build --configuration=production --output-style=static', { stdio: 'inherit', cwd: ROOT });
}

rmSync(SITE, { recursive: true, force: true });
mkdirSync(SITE, { recursive: true });

// Datos compartidos, una sola vez.
cpSync(join(ROOT, 'data'), join(SITE, 'datos'), { recursive: true, filter: (p) => statSync(p).isDirectory() || p.endsWith('.json') });

const ficheros = (dir) =>
  readdirSync(dir, { recursive: true })
    .map(String)
    .filter((f) => statSync(join(dir, f)).isFile());

const leer = (html, re) => html.match(re)?.[1]?.trim() ?? '';

for (const app of APPS) {
  const origen = join(ROOT, 'dist/apps', app, 'browser');
  if (!existsSync(origen)) throw new Error(`Falta el build de ${app}`);
  const destino = join(SITE, app);
  cpSync(origen, destino, { recursive: true });
  rmSync(join(destino, 'datos'), { recursive: true, force: true });

  const indexPath = join(destino, 'index.html');
  let html = readFileSync(indexPath, 'utf8');
  const titulo = leer(html, /<title>([^<]*)<\/title>/).replace(' · Ciudadano Abierto', '');
  const descripcion = leer(html, /<meta name="description" content="([^"]*)"/);

  // Manifiesto e icono (marca «CA» del tema común).
  writeFileSync(
    join(destino, 'icon.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#12283c"/><rect x="96" y="160" width="320" height="192" rx="40" fill="#e9bc67"/><text x="256" y="300" font-family="system-ui,sans-serif" font-size="140" font-weight="900" text-anchor="middle" fill="#14283c">CA</text></svg>',
  );
  writeFileSync(
    join(destino, 'manifest.webmanifest'),
    JSON.stringify(
      {
        name: `${titulo} · Ciudadano Abierto`,
        short_name: titulo,
        description: descripcion,
        lang: 'es',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f2f5f8',
        theme_color: '#12283c',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      null,
      2,
    ),
  );

  // Service worker: guarda la app para usarla sin conexión; los datos, con red primero y copia de respaldo.
  const archivos = ficheros(destino).filter((f) => !f.endsWith('sw.js'));
  const version = createHash('sha256')
    .update(archivos.map((f) => f + statSync(join(destino, f)).size).join('|'))
    .digest('hex')
    .slice(0, 12);
  writeFileSync(
    join(destino, 'sw.js'),
    `// Generado por scripts/build-pages.mjs. Versión ${version}.
const CACHE = 'ca-${app}-${version}';
const DATOS = 'ca-datos';
const PRECACHE = ${JSON.stringify(['./', ...archivos.map((f) => './' + f.split('\\').join('/'))])};
const PREDATOS = ${JSON.stringify((DATOS_APP[app] ?? []).map((d) => `../datos/${d}.json`))};
self.addEventListener('install', (e) => e.waitUntil(Promise.all([
  caches.open(CACHE).then((c) => c.addAll(PRECACHE)),
  caches.open(DATOS).then((c) => Promise.all(PREDATOS.map((u) => c.add(u).catch(() => undefined)))),
]).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ca-${app}-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/datos/')) {
    // Datos: primero la red (para tener la última versión) y, sin conexión, la última copia válida.
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copia = r.clone(); caches.open(DATOS).then((c) => c.put(e.request, copia)); } return r; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
`,
  );

  // Base relativa, ubicación de los datos compartidos y enlace al manifiesto.
  html = html.replace(/<base href="[^"]*"\s*\/?>/, '<base href="./" />');
  html = html.replace(
    '</head>',
    `  <link rel="manifest" href="manifest.webmanifest" />\n    <meta name="theme-color" content="#12283c" />\n    <link rel="apple-touch-icon" href="icon.svg" />${CON_DATOS.includes(app) ? '\n    <meta name="ca-datos" content="../datos/" />' : ''}\n  </head>`,
  );
  writeFileSync(indexPath, html);
}

// Raíz: redirige al portal. 404: vuelve al portal (las rutas internas usan «#»).
const redir = (to) =>
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Ciudadano Abierto</title><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${to}"></head><body><p><a href="${to}">Ir a Ciudadano Abierto</a></p></body></html>`;
writeFileSync(join(SITE, 'index.html'), redir('portal/'));
writeFileSync(join(SITE, '404.html'), redir('/'));
// Herramientas fusionadas (0.3): sus direcciones antiguas llevan a la nueva, para no romper enlaces compartidos.
const REDIRECCIONES = {
  'mi-factura': '../mi-luz/',
  'mi-energia': '../mi-luz/#/placas',
  'aprende-finanzas': '../ahorrar-con-cabeza/#/interes-compuesto',
  'mi-jubilacion': '../ahorrar-con-cabeza/#/jubilacion',
};
for (const [antigua, nueva] of Object.entries(REDIRECCIONES)) {
  mkdirSync(join(SITE, antigua), { recursive: true });
  writeFileSync(join(SITE, antigua, 'index.html'), redir(nueva));
}
writeFileSync(join(SITE, '.nojekyll'), '');

const total = ficheros(SITE).reduce((n, f) => n + statSync(join(SITE, f)).size, 0);
console.log(`Sitio listo en ${relative(ROOT, SITE)}: ${APPS.length} apps, ${(total / 1e6).toFixed(1)} MB.`);
