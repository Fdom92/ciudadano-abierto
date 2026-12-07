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
/** Dirección pública del sitio: la única fuente de las URL absolutas (vista previa al compartir, canonical). */
const SITIO = (process.env.SITIO_URL ?? 'https://fdom92.github.io/ciudadano-abierto/').replace(/\/?$/, '/');
const NOMBRE = 'Ciudadano Abierto';
const OG_ANCHO = 1200;
const OG_ALTO = 630;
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
  // El índice y las medias al instalar; cada provincia, al consultarla (red primero y copia de respaldo).
  'observatorio-municipal': ['municipios/indice', 'municipios/medias'],
  'mi-poder-adquisitivo': ['historico'],
  'mi-hipoteca': ['tipos-interes'],
};
const CON_DATOS = Object.keys(DATOS_APP);

if (!process.argv.includes('--skip-build')) {
  execSync('npx nx run-many -t build --configuration=production --output-style=static', { stdio: 'inherit', cwd: ROOT });
}

rmSync(SITE, { recursive: true, force: true });
mkdirSync(SITE, { recursive: true });

// La capa de datos se publica entera en datos/ (series, normativa y contenido), salvo la ficha de proyecto de Nx.
cpSync(join(ROOT, 'data'), join(SITE, 'datos'), {
  recursive: true,
  filter: (p) => statSync(p).isDirectory() || (p.endsWith('.json') && !p.endsWith('project.json')),
});

const ficheros = (dir) =>
  readdirSync(dir, { recursive: true })
    .map(String)
    .filter((f) => statSync(join(dir, f)).isFile());

const leer = (html, re) => html.match(re)?.[1]?.trim() ?? '';
/** Iconos de línea (libs/ui/src/lib/iconos.ts) y necesidad de cada herramienta (catálogo), para el icono de cada app. */
const iconosTs = readFileSync(join(ROOT, 'libs/ui/src/lib/iconos.ts'), 'utf8');
const ICONOS = Object.fromEntries([...iconosTs.matchAll(/'([a-z-]+)':\s*'([^']+)'/g)].map(([, id, svg]) => [id, svg]));
const LOGO = iconosTs.match(/export const LOGO = '([^']+)'/)?.[1] ?? '';
const catalogo = readFileSync(join(ROOT, 'libs/search/src/lib/catalog.ts'), 'utf8');
const NECESIDAD = Object.fromEntries([...catalogo.matchAll(/id: '([^']+)',\s*name: '[^']+',\s*category: '([^']+)'/g)].map(([, id, c]) => [id, c]));
/** Colores del tema oscuro (libs/ui/src/styles/theme.css): legibles sobre el fondo azul noche del icono. */
const COLOR_ICONO = { dinero: '#f0b45a', casa: '#6fcdb3', vida: '#b89ae0', pais: '#7fb3dd' };
/** Icono de la app: su dibujo de línea sobre azul noche; el portal, el logo en dorado. */
const iconoApp = (app) => {
  const dibujo = ICONOS[app] ?? LOGO;
  const color = ICONOS[app] ? (COLOR_ICONO[NECESIDAD[app]] ?? '#e9bc67') : '#e9bc67';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#12283c"/><svg x="96" y="96" width="320" height="320" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${dibujo}</svg></svg>`;
};
/** Pregunta de cada herramienta para el título al compartir («Mi Nómina — ¿cuánto voy a cobrar al mes?»). */
const TEXTOS = JSON.parse(readFileSync(join(ROOT, 'scripts/og/textos.json'), 'utf8'));
/** «¿Cuánto voy…?» → «¿cuánto voy…?»; «Herramientas…» → «herramientas…»; sin el punto final. */
const enMinuscula = (s) => s.replace(/^(¿?)(\p{Lu})/u, (_, a, b) => a + b.toLowerCase()).replace(/\.$/, '');
const tituloCompartir = (app, nombre) => (TEXTOS[app] ? `${nombre} — ${enMinuscula(TEXTOS[app].pregunta)}` : nombre);
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Etiquetas para la vista previa al compartir (Open Graph y Twitter) y la canonical, con URL absolutas. */
function etiquetasCompartir({ titulo, descripcion, url, imagen, alt }) {
  return [
    `<link rel="canonical" href="${attr(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${NOMBRE}" />`,
    `<meta property="og:locale" content="es_ES" />`,
    `<meta property="og:title" content="${attr(titulo)}" />`,
    `<meta property="og:description" content="${attr(descripcion)}" />`,
    `<meta property="og:url" content="${attr(url)}" />`,
    `<meta property="og:image" content="${attr(imagen)}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="${OG_ANCHO}" />`,
    `<meta property="og:image:height" content="${OG_ALTO}" />`,
    `<meta property="og:image:alt" content="${attr(alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${attr(titulo)}" />`,
    `<meta name="twitter:description" content="${attr(descripcion)}" />`,
    `<meta name="twitter:image" content="${attr(imagen)}" />`,
  ].join('\n    ');
}

for (const app of APPS) {
  const origen = join(ROOT, 'dist/apps', app, 'browser');
  if (!existsSync(origen)) throw new Error(`Falta el build de ${app}`);
  const destino = join(SITE, app);
  cpSync(origen, destino, { recursive: true });
  rmSync(join(destino, 'datos'), { recursive: true, force: true });

  const indexPath = join(destino, 'index.html');
  let html = readFileSync(indexPath, 'utf8');
  const tituloCompleto = leer(html, /<title>([^<]*)<\/title>/);
  // «Mi Nómina · Ciudadano Abierto» → «Mi Nómina»; «Ciudadano Abierto · Herramientas…» (portal) → «Ciudadano Abierto».
  const titulo = tituloCompleto.split(' · ')[0];
  const descripcion = leer(html, /<meta name="description" content="([^"]*)"/);

  // Manifiesto e icono (el de la herramienta, o el logo en el portal).
  writeFileSync(join(destino, 'icon.svg'), iconoApp(app));

  writeFileSync(
    join(destino, 'manifest.webmanifest'),
    JSON.stringify(
      {
        name: titulo === NOMBRE ? NOMBRE : `${titulo} · ${NOMBRE}`,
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
  // La imagen de vista previa solo la piden las redes al compartir: no se guarda al instalar la app.
  const archivos = ficheros(destino).filter((f) => !f.endsWith('sw.js') && f !== 'og.png');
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

  // Favicon: el icono propio de la app.
  html = html.replace(/<link rel="icon"[^>]*>/, '<link rel="icon" type="image/svg+xml" href="icon.svg" />');
  // Base relativa, ubicación de los datos compartidos y enlace al manifiesto.
  html = html.replace(/<base href="[^"]*"\s*\/?>/, '<base href="./" />');
  html = html.replace(
    '</head>',
    `${etiquetasCompartir({ titulo: tituloCompartir(app, titulo), descripcion, url: SITIO + app + '/', imagen: SITIO + app + '/og.png', alt: `${titulo}: ${descripcion}` })}\n    <link rel="manifest" href="manifest.webmanifest" />\n    <meta name="theme-color" content="#12283c" />\n    <link rel="apple-touch-icon" href="icon.svg" />${CON_DATOS.includes(app) ? '\n    <meta name="ca-datos" content="../datos/" />' : ''}\n  </head>`,
  );
  writeFileSync(indexPath, html);
}

// Raíz: redirige al portal. 404: vuelve al portal (las rutas internas usan «#»).
const redir = (to) =>
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Ciudadano Abierto</title><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${to}"></head><body><p><a href="${to}">Ir a Ciudadano Abierto</a></p></body></html>`;
// Raíz: es el enlace que se comparte, así que lleva su propia vista previa (la del portal) además de la redirección.
const portalHtml = readFileSync(join(SITE, 'portal', 'index.html'), 'utf8');
const portalTitulo = leer(portalHtml, /<title>([^<]*)<\/title>/);
const portalDesc = leer(portalHtml, /<meta name="description" content="([^"]*)"/);
cpSync(join(SITE, 'portal', 'og.png'), join(SITE, 'og.png'));
writeFileSync(
  join(SITE, 'index.html'),
  `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>${attr(portalTitulo)}</title>
    <meta name="description" content="${attr(portalDesc)}" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta http-equiv="refresh" content="0; url=portal/" />
    ${etiquetasCompartir({ titulo: tituloCompartir('portal', NOMBRE), descripcion: portalDesc, url: SITIO, imagen: SITIO + 'og.png', alt: `${NOMBRE}: herramientas públicas para entender tu dinero, tus derechos y tu país` }).replace(`href="${attr(SITIO)}"`, `href="${attr(SITIO + 'portal/')}"`)}
  </head>
  <body>
    <p><a href="portal/">Ir a ${NOMBRE}</a></p>
  </body>
</html>
`,
);
writeFileSync(join(SITE, '404.html'), redir('/'));
// Herramientas fusionadas en otras: sus direcciones antiguas llevan a la nueva, para no romper enlaces compartidos.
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

comprobarCompartir();

/**
 * Comprobación del build: la raíz y cada app llevan las etiquetas de vista previa con URL absolutas y su imagen es un
 * PNG de 1200 × 630. Si algo falta, el build falla (también en el workflow de publicación).
 */
function comprobarCompartir() {
  const paginas = [
    { html: join(SITE, 'index.html'), png: join(SITE, 'og.png') },
    ...APPS.map((a) => ({ html: join(SITE, a, 'index.html'), png: join(SITE, a, 'og.png') })),
  ];
  const obligatorias = [
    'og:title',
    'og:description',
    'og:type',
    'og:url',
    'og:locale',
    'og:image',
    'og:image:width',
    'og:image:height',
    'og:image:alt',
    'twitter:card',
  ];
  const errores = [];
  for (const { html, png } of paginas) {
    const h = readFileSync(html, 'utf8');
    const donde = relative(SITE, html);
    for (const p of obligatorias) {
      const v = h.match(new RegExp(`<meta (?:property|name)="${p}" content="([^"]*)"`))?.[1];
      if (!v) errores.push(`${donde}: falta ${p}`);
      else if ((p === 'og:url' || p === 'og:image') && !v.startsWith(SITIO)) errores.push(`${donde}: ${p} no es absoluta (${v})`);
    }
    const canonical = h.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    if (!canonical?.startsWith(SITIO)) errores.push(`${donde}: canonical ausente o relativa`);
    if (!/twitter:card" content="summary_large_image"/.test(h)) errores.push(`${donde}: twitter:card no es summary_large_image`);
    if (!existsSync(png)) {
      errores.push(`${relative(SITE, png)}: no existe (genera las imágenes con node scripts/og/generar-og.mjs)`);
      continue;
    }
    const b = readFileSync(png);
    const esPng = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    if (!esPng || b.readUInt32BE(16) !== OG_ANCHO || b.readUInt32BE(20) !== OG_ALTO)
      errores.push(`${relative(SITE, png)}: no es un PNG de ${OG_ANCHO} × ${OG_ALTO}`);
  }
  if (errores.length) throw new Error('Vista previa al compartir incompleta:\n' + errores.join('\n'));
  console.log(`Vista previa al compartir: ${paginas.length} páginas con etiquetas e imagen de ${OG_ANCHO} × ${OG_ALTO}.`);
}

const total = ficheros(SITE).reduce((n, f) => n + statSync(join(SITE, f)).size, 0);
console.log(`Sitio listo en ${relative(ROOT, SITE)}: ${APPS.length} apps, ${(total / 1e6).toFixed(1)} MB.`);
