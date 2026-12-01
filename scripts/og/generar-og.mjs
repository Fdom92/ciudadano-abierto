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
 * (`apps/portal/src/app/pages/iconos.ts`). Estilo sobrio, con los colores del portal; sin escudos ni banderas.
 */
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const catalogo = readFileSync(join(ROOT, 'libs/search/src/lib/catalog.ts'), 'utf8');
const iconosTs = readFileSync(join(ROOT, 'apps/portal/src/app/pages/iconos.ts'), 'utf8');

/** Herramientas del catálogo: id, nombre, frase y necesidad. */
const herramientas = [...catalogo.matchAll(/id: '([^']+)',\s*name: '([^']+)',\s*category: '([^']+)',[\s\S]*?problem: '([^']+)'/g)].map(
  ([, id, nombre, categoria, frase]) => ({ id, nombre, categoria, frase }),
);
const iconos = Object.fromEntries([...iconosTs.matchAll(/'([a-z-]+)':\s*'([^']+)'/g)].map(([, id, svg]) => [id, svg]));

/** Colores del tema (libs/ui/src/styles/theme.css): fondo, texto, marca y paleta categórica. */
const C = { fondo: '#f2f5f8', texto: '#172536', gris: '#55687a', borde: '#d8e1e9', oscuro: '#12283c', marca: '#e9bc67' };
const COLOR = { dinero: '#d08a1e', casa: '#2e8b74', vida: '#7a5aa6', pais: '#245d88' };

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const icono = (id, color, tam) =>
  `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${iconos[id] ?? ''}</svg>`;

const base = (cuerpo, acento) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; font-family: Inter, system-ui, sans-serif; background: ${C.fondo}; color: ${C.texto};
         display: flex; flex-direction: column; padding: 64px 72px 0; position: relative; overflow: hidden; }
  .marca { display: flex; align-items: center; gap: 18px; font-size: 30px; font-weight: 700; color: ${C.oscuro}; }
  .ca { background: ${C.marca}; color: #14283c; font-weight: 900; font-size: 24px; border-radius: 12px; padding: 10px 14px; letter-spacing: .02em; }
  .cuerpo { flex: 1; display: flex; align-items: center; gap: 56px; }
  .textos { flex: 1; }
  h1 { font-size: 84px; line-height: 1.02; letter-spacing: -0.03em; font-weight: 800; }
  p { margin-top: 26px; font-size: 34px; line-height: 1.3; color: ${C.gris}; max-width: 760px; }
  .pie { display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.borde}; padding: 22px 0 26px;
         font-size: 22px; color: ${C.gris}; }
  .barra { position: absolute; left: 0; right: 0; bottom: 0; height: 12px; background: ${acento}; }
  .tile { flex: none; display: grid; place-items: center; border-radius: 40px; }
</style></head><body>${cuerpo}<div class="barra"></div></body></html>`;

const pie = `<div class="pie"><span>Gratis · sin cuentas · sin publicidad · código abierto</span><span>fdom92.github.io/ciudadano-abierto</span></div>`;

function paginaHerramienta(h) {
  const color = COLOR[h.categoria] ?? COLOR.pais;
  return base(
    `<div class="marca"><span class="ca">CA</span>Ciudadano Abierto</div>
     <div class="cuerpo">
       <div class="textos"><h1>${esc(h.nombre)}</h1><p>${esc(h.frase)}</p></div>
       <div class="tile" style="width:300px;height:300px;background:${color}1f">${icono(h.id, color, 190)}</div>
     </div>${pie}`,
    color,
  );
}

function paginaGeneral() {
  const muestra = [
    ['mi-nomina', COLOR.dinero],
    ['mi-luz', COLOR.casa],
    ['tramites-facil', COLOR.vida],
    ['observatorio-espana', COLOR.pais],
  ];
  return base(
    `<div class="marca"><span class="ca">CA</span>Ciudadano Abierto</div>
     <div class="cuerpo">
       <div class="textos"><h1 style="font-size:70px">Herramientas públicas para entender tu dinero, tus derechos y tu país</h1></div>
       <div style="display:grid;grid-template-columns:repeat(2,150px);gap:20px;flex:none">
         ${muestra.map(([id, c]) => `<div class="tile" style="width:150px;height:150px;border-radius:28px;background:${c}1f">${icono(id, c, 96)}</div>`).join('')}
       </div>
     </div>${pie}`,
    `linear-gradient(90deg, ${COLOR.dinero} 0 25%, ${COLOR.casa} 25% 50%, ${COLOR.vida} 50% 75%, ${COLOR.pais} 75%)`,
  );
}

const navegador = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const destinos = [{ ruta: join(ROOT, 'apps/portal/public/og.png'), html: paginaGeneral() }];
for (const h of herramientas) {
  if (!existsSync(join(ROOT, 'apps', h.id, 'src/index.html'))) throw new Error(`El catálogo cita ${h.id}, que no existe en apps/`);
  if (!iconos[h.id]) throw new Error(`Falta el icono de ${h.id} en apps/portal/src/app/pages/iconos.ts`);
  destinos.push({ ruta: join(ROOT, 'apps', h.id, 'public/og.png'), html: paginaHerramienta(h) });
}
for (const d of destinos) {
  await pagina.setContent(d.html, { waitUntil: 'load' });
  await pagina.screenshot({ path: d.ruta, type: 'png' });
  console.log('Generada', d.ruta.replace(ROOT, ''));
}
await navegador.close();
