/**
 * Crea el esqueleto de una herramienta nueva, lista para compilar, probar y publicar:
 *
 *   npm run nueva-herramienta -- mi-id --nombre "Mi Herramienta" --necesidad dinero --pregunta "¿Cuánto…?" [--frase "…"] [--palabras "a, b"]
 *
 * - apps/<id>/: configuración (copiada de una app de referencia), cabecera común, rutas, una pantalla con el marco `ca-tool` y un test.
 * - Catálogo (`libs/search/src/lib/catalog.ts`) con estado «en construcción», icono provisional (`libs/ui/src/lib/iconos.ts`),
 *   textos para compartir (`scripts/og/textos.json`) e imagen provisional al compartir.
 * - README.md y ROADMAP.md con la estructura común.
 *
 * No inventa datos: la pantalla generada solo tiene un campo de ejemplo y deja marcado dónde va el cálculo (en `libs/`) y los datos
 * (en `data/`). Los siguientes pasos se imprimen al terminar y están en CONTRIBUTING.md, «Añadir una herramienta nueva».
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
/** App de referencia de la que se copia la configuración (sin su contenido). */
const REFERENCIA = 'mi-hipoteca';
const NECESIDADES = ['dinero', 'casa', 'vida', 'pais'];

function salir(mensaje) {
  console.error(`\n✘ ${mensaje}\n\nUso: npm run nueva-herramienta -- mi-id --nombre "Mi Herramienta" --necesidad ${NECESIDADES.join('|')} --pregunta "¿…?"\n`);
  process.exit(1);
}

// --- Argumentos ---
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--'));
const opcion = (nombre) => {
  const i = args.indexOf(`--${nombre}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const nombre = opcion('nombre');
const necesidad = opcion('necesidad');
const pregunta = opcion('pregunta');
const frase = opcion('frase') ?? pregunta;
const palabras = (opcion('palabras') ?? nombre ?? '')
  .split(',')
  .map((p) => p.trim().toLowerCase())
  .filter(Boolean);

if (!id || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) salir('Falta el identificador o no es válido: minúsculas, números y guiones (por ejemplo, mi-pension).');
if (existsSync(join(ROOT, 'apps', id))) salir(`Ya existe apps/${id}.`);
if (!nombre) salir('Falta --nombre (como se verá en la web, por ejemplo «Mi Pensión»).');
if (!NECESIDADES.includes(necesidad)) salir(`--necesidad debe ser una de: ${NECESIDADES.join(', ')}.`);
if (!pregunta) salir('Falta --pregunta: la pregunta que responde la herramienta (por ejemplo, «¿Cuánto cobraré de pensión?»).');

const leer = (ruta) => readFileSync(join(ROOT, ruta), 'utf8');
const escribir = (ruta, contenido) => {
  mkdirSync(dirname(join(ROOT, ruta)), { recursive: true });
  writeFileSync(join(ROOT, ruta), contenido);
  console.log('  +', ruta);
};
const ts = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const html = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

console.log(`\nCreando ${nombre} (apps/${id})…`);

// --- 1. Configuración, copiada de la app de referencia cambiando solo su nombre ---
const puertos = readdirSync(join(ROOT, 'apps'))
  .map((a) => join(ROOT, 'apps', a, 'project.json'))
  .filter(existsSync)
  .flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/"port": (\d+)/g)].map((m) => Number(m[1])));
const puerto = Math.max(4200, ...puertos) + 1;
for (const f of ['project.json', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.spec.json', 'vite.config.mts', 'eslint.config.mjs', 'src/test-setup.ts']) {
  let c = leer(`apps/${REFERENCIA}/${f}`).replaceAll(REFERENCIA, id);
  if (f === 'project.json') c = c.replace(/"port": \d+/g, `"port": ${puerto}`);
  escribir(`apps/${id}/${f}`, c);
}
mkdirSync(join(ROOT, 'apps', id, 'public'), { recursive: true });
copyFileSync(join(ROOT, 'apps', REFERENCIA, 'public/favicon.ico'), join(ROOT, 'apps', id, 'public/favicon.ico'));
// Imagen al compartir provisional (la del portal) hasta generar la suya con scripts/og/generar-og.mjs.
copyFileSync(join(ROOT, 'apps/portal/public/og.png'), join(ROOT, 'apps', id, 'public/og.png'));
console.log(`  + apps/${id}/public/ (favicon e imagen al compartir provisional)`);

// --- 2. Código de la app ---
escribir(
  `apps/${id}/src/index.html`,
  `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>${html(nombre)} · Ciudadano Abierto</title>
    <base href="/" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${html(frase)}" />
    <link rel="icon" type="image/x-icon" href="favicon.ico" />
  </head>
  <body>
    <ca-root><p style="padding: 1rem; font-family: system-ui">Cargando ${html(nombre)}…</p></ca-root>
    <noscript>Esta herramienta necesita JavaScript. Todos los cálculos se hacen en tu navegador.</noscript>
  </body>
</html>
`,
);
escribir(`apps/${id}/src/main.ts`, leer(`apps/${REFERENCIA}/src/main.ts`));
escribir(`apps/${id}/src/styles.css`, `/* Estilos propios de ${nombre}. El tema común está en libs/ui/src/styles/theme.css. */\n`);
escribir(`apps/${id}/src/app/app.config.ts`, leer(`apps/${REFERENCIA}/src/app/app.config.ts`));
escribir(
  `apps/${id}/src/app/app.ts`,
  `import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CaShell, NavLink } from '@ca/ui';

@Component({
  selector: 'ca-root',
  imports: [RouterOutlet, CaShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`<ca-shell herramienta="${id}" appName="${html(nombre)}" tagline="${html(frase)}" [links]="links"><router-outlet /></ca-shell>\`,
})
export class App {
  /** Pestañas de la herramienta (una por pantalla). */
  protected readonly links: NavLink[] = [{ path: '/', label: 'Calcular', exact: true }];
}
`,
);
escribir(
  `apps/${id}/src/app/app.routes.ts`,
  `import { Route } from '@angular/router';
import { HomePage } from './pages/home';

export const appRoutes: Route[] = [
  { path: '', component: HomePage, title: '${ts(nombre)}' },
  { path: '**', redirectTo: '' },
];
`,
);
escribir(
  `apps/${id}/src/app/pages/home.ts`,
  `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CaEspera, CaNumber, CaTool } from '@ca/ui';

/**
 * Pantalla principal con el marco común en tres niveles (\`ca-tool\`, ver libs/ui/README.md).
 * El cálculo va en una función pura de libs/ (por ejemplo, libs/calculators) con sus tests, y sus datos en data/ con su fuente:
 * aquí solo se recogen los datos de la persona y se presenta la respuesta.
 */
@Component({
  selector: 'ca-home',
  imports: [CaTool, CaEspera, CaNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <ca-tool titulo="${html(pregunta)}" intro="Escribe tus datos y verás la respuesta." afinar="">
      <ng-container caCampos>
        <ca-number label="Dato principal" [min]="0" [vacio]="true" [(value)]="dato" />
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe tus datos y aquí verás la respuesta.</p></ca-espera>
        } @else {
          <p>Herramienta en construcción: aquí irá la respuesta.</p>
        }
      </ng-container>
      <div caDetalle>
        <p class="ca-muted">Aquí irán el método, el desglose y las fuentes (ca-sources).</p>
      </div>
    </ca-tool>
  \`,
})
export class HomePage {
  protected readonly dato = signal(0);
  protected readonly listo = computed(() => this.dato() > 0);
}
`,
);
escribir(`apps/${id}/src/app/app.spec.ts`, leer(`apps/${REFERENCIA}/src/app/app.spec.ts`).replaceAll('Mi Hipoteca', nombre.replace(/'/g, "\\'")));

// --- 3. Documentación con la estructura común ---
escribir(
  `apps/${id}/README.md`,
  `# ${nombre}
> ${pregunta}

${frase === pregunta ? 'Qué hace, en una o dos frases.' : frase}

## Cómo funciona
1. Paso a paso del cálculo, en general.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantalla | \`src/app/pages/home.ts\` |
| Cálculo | \`libs/…\` (función pura con tests) |
| Datos y cifras de la ley | \`data/…\` (con su fuente; ver \`data/README.md\`) |

## Datos y fuentes
Fuentes oficiales que usa, con su fecha de consulta.

## Límites
- Lo que no calcula o no tiene en cuenta.

## Desarrollo
\`npx nx serve ${id}\` · \`npx nx test ${id}\` · sitio completo: \`npm run build:pages\`. Hoja de ruta: [\`ROADMAP.md\`](ROADMAP.md).
`,
);
escribir(
  `apps/${id}/ROADMAP.md`,
  `# ${nombre}: hoja de ruta

## Primera versión
- [ ] Cálculo en \`libs/\` con tests y casos límite
- [ ] Datos y cifras legales en \`data/\`, anotadas en \`docs/PARAMETROS-VERIFICADOS.md\`
- [ ] Pantalla con resultado, «Afinar» y «Cómo lo calculamos» con fuentes
- [ ] Icono propio y imagen al compartir (\`node scripts/og/generar-og.mjs\`)
- [ ] Estado «disponible» en el catálogo
`,
);

// --- 4. Registro en el catálogo, iconos y textos para compartir ---
const catalogo = 'libs/search/src/lib/catalog.ts';
const entrada = `  {
    id: '${id}',
    name: '${ts(nombre)}',
    category: '${necesidad}',
    version: '0.1.0',
    status: 'en-construccion',
    problem: '${ts(frase)}',
    keywords: [${palabras.map((p) => `'${ts(p)}'`).join(', ')}],
  },
];
`;
const c = leer(catalogo);
if (!c.trimEnd().endsWith('];')) salir(`No encuentro el final de la lista TOOLS en ${catalogo}.`);
writeFileSync(join(ROOT, catalogo), c.trimEnd().replace(/\];$/, '') + entrada.replace(/^/, ''));
console.log('  ~', catalogo, '(estado «en construcción»)');

const iconos = 'libs/ui/src/lib/iconos.ts';
const i = leer(iconos);
writeFileSync(
  join(ROOT, iconos),
  i
    .trimEnd()
    .replace(
      /\};$/,
      `  // Provisional: dibuja el icono de la herramienta (trazos de 24 × 24, sin relleno).\n  '${id}': '<circle cx="12" cy="12" r="8"/><path d="M12 8v5"/><path d="M12 16h.01"/>',\n};\n`,
    ),
);
console.log('  ~', iconos, '(icono provisional)');

const textos = 'scripts/og/textos.json';
const t = JSON.parse(leer(textos));
t[id] = { pregunta, incluye: [] };
writeFileSync(join(ROOT, textos), JSON.stringify(t, null, 2) + '\n');
console.log('  ~', textos);

console.log(`
✔ ${nombre} creada. Siguientes pasos (CONTRIBUTING.md, «Añadir una herramienta nueva»):
  1. npx nx serve ${id}                    para verla en local (puerto ${puerto})
  2. El cálculo, en libs/ con tests; los datos, en data/ con su fuente (data/README.md)
  3. Su icono en ${iconos}, lo que incluye en ${textos} y su imagen: node scripts/og/generar-og.mjs
  4. Su README y su ROADMAP, y su fila en la tabla del README raíz
  5. Cuando esté lista, estado «disponible» en ${catalogo}
  Comprobación: npx nx run-many -t lint typecheck test build && npm run build:pages
`);
