/**
 * Genera las imágenes de vista previa al compartir un enlace (Open Graph, 1200 × 630 PNG):
 * una general (portal y raíz del sitio) y una por herramienta, en `apps/<app>/public/og.png`.
 *
 * Se ejecuta a mano cuando cambia el nombre, la frase o el icono de una herramienta, y las imágenes se versionan:
 *   node scripts/og/generar-og.mjs
 * Necesita Playwright con Chromium (no hace falta en CI: `build-pages.mjs` solo copia y comprueba las imágenes). Si el Chromium
 * instalado no es el de la versión de Playwright del repositorio, indica su ruta: CHROMIUM=/ruta/a/chromium node scripts/og/generar-og.mjs
 *
 * Textos e iconos salen del catálogo (`libs/search/src/lib/catalog.ts`) y de los iconos del portal
 * (`libs/ui/src/lib/iconos.ts`). Sin escudos, banderas ni nada que parezca una web oficial.
 */
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const catalogo = readFileSync(join(ROOT, 'libs/search/src/lib/catalog.ts'), 'utf8');
const iconosTs = readFileSync(join(ROOT, 'libs/ui/src/lib/iconos.ts'), 'utf8');
const LOGO = iconosTs.match(/export const LOGO = '([^']+)'/)?.[1] ?? '';

/** Herramientas del catálogo: id, nombre, frase y necesidad. */
const herramientas = [...catalogo.matchAll(/id: '([^']+)',\s*name: '([^']+)',\s*category: '([^']+)',[\s\S]*?problem: '([^']+)'/g)].map(
  ([, id, nombre, categoria, frase]) => ({ id, nombre, categoria, frase }),
);
const iconos = Object.fromEntries([...iconosTs.matchAll(/'([a-z-]+)':\s*'([^']+)'/g)].map(([, id, svg]) => [id, svg]));

/**
 * Estilo común con los demás proyectos del autor (Azimut, Cerberus): fondo oscuro, franja de color arriba, icono de línea
 * centrado, nombre en mayúsculas espaciadas, una frase gancho, qué incluye y una línea final en el color de acento.
 * Colores del tema oscuro de Ciudadano Abierto (libs/ui/src/styles/theme.css).
 */
const C = { fondo: '#0f1a24', texto: '#e6edf3', gris: '#9fb2c3', marca: '#e9bc67' };
const COLOR = { dinero: '#f0b45a', casa: '#6fcdb3', vida: '#b89ae0', pais: '#7fb3dd' };

/** Pregunta que responde cada herramienta (su título) y qué incluye: scripts/og/textos.json, compartido con build-pages.mjs. */
const TEXTOS = JSON.parse(readFileSync(join(ROOT, 'scripts/og/textos.json'), 'utf8'));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const icono = (id, color, tam) =>
  `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${iconos[id] ?? ''}</svg>`;

function tarjeta({ simbolo, nombre, gancho, incluye, pie, acento }) {
  const largo = nombre.length > 16;
  const ganchoLargo = gancho.length > 60;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; font-family: Inter, system-ui, sans-serif; background: ${C.fondo}; color: ${C.texto};
         display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 70px;
         border-top: 8px solid ${acento}; }
  .simbolo { height: 150px; display: grid; place-items: center; margin-bottom: 34px; }
  h1 { font-size: ${largo ? 62 : 76}px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; line-height: 1.05; margin-right: -0.16em; }
  .gancho { margin-top: 26px; font-size: ${ganchoLargo ? 29 : 32}px; line-height: 1.3; }
  .incluye { margin-top: 18px; font-size: 25px; color: ${C.gris}; }
  .pie { margin-top: 26px; font-size: 25px; color: ${acento}; }
  .ca { display: grid; place-items: center; width: 150px; height: 108px; border: 5px solid ${C.marca}; border-radius: 26px;
        color: ${C.marca}; font-size: 54px; font-weight: 900; letter-spacing: 0.04em; }
</style></head><body>
  <div class="simbolo">${simbolo}</div>
  <h1>${esc(nombre)}</h1>
  <p class="gancho">${esc(gancho)}</p>
  <p class="incluye">${incluye.map(esc).join(' · ')}</p>
  <p class="pie">${esc(pie)}</p>
</body></html>`;
}

function paginaHerramienta(h) {
  const color = COLOR[h.categoria] ?? COLOR.pais;
  const { pregunta: gancho, incluye } = TEXTOS[h.id];
  return tarjeta({
    simbolo: icono(h.id, color, 150),
    nombre: h.nombre,
    gancho,
    incluye,
    pie: 'Ciudadano Abierto · Gratis · Sin cuentas · Nada sale de tu navegador',
    acento: color,
  });
}

function paginaGeneral() {
  return tarjeta({
    simbolo: `<svg viewBox="0 0 24 24" width="150" height="150" fill="none" stroke="${C.marca}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${LOGO}</svg>`,
    nombre: 'Ciudadano Abierto',
    gancho: TEXTOS.portal.pregunta,
    incluye: TEXTOS.portal.incluye,
    pie: 'Datos oficiales · Sin cuentas · Nada sale de tu navegador · Gratis',
    acento: C.marca,
  });
}

const navegador = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const destinos = [{ ruta: join(ROOT, 'apps/portal/public/og.png'), html: paginaGeneral() }];
for (const h of herramientas) {
  if (!existsSync(join(ROOT, 'apps', h.id, 'src/index.html'))) throw new Error(`El catálogo cita ${h.id}, que no existe en apps/`);
  if (!iconos[h.id]) throw new Error(`Falta el icono de ${h.id} en libs/ui/src/lib/iconos.ts`);
  if (!TEXTOS[h.id]) throw new Error(`Falta la pregunta y lo que incluye ${h.id} en scripts/og/textos.json`);
  destinos.push({ ruta: join(ROOT, 'apps', h.id, 'public/og.png'), html: paginaHerramienta(h) });
}
for (const d of destinos) {
  await pagina.setContent(d.html, { waitUntil: 'load' });
  await pagina.screenshot({ path: d.ruta, type: 'png' });
  console.log('Generada', d.ruta.replace(ROOT, ''));
}
await navegador.close();
