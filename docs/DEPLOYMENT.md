# Despliegue y actualización

## Sitio estático
```bash
npm ci
npm run build:pages     # compila las 16 apps y genera dist/site/
npm run serve:pages     # prueba local en http://localhost:4300
```

`dist/site/` contiene una carpeta por app (base relativa y rutas con «#»), `datos/` con los JSON compartidos (una sola copia),
y en cada app `manifest.webmanifest`, `icon.svg` y `sw.js` (instalable y utilizable sin conexión). La raíz redirige al portal.

## Cómo se mantiene actualizado

```
lunes ──► «Actualizar datos» descarga Eurostat, INE y Seguridad Social ──► pull request ──► revisión ──► fusión en main
                                                                                       │
                                               «Publicar en GitHub Pages» ◄────────────┘ (automático)
```

| Workflow | Cuándo | Interruptor (Settings → Secrets and variables → Actions → Variables) |
|----------|--------|------------------------------------------|
| Comprobación (`ci.yml`) | Cada cambio en `main` y cada pull request | Siempre activo |
| Publicar en GitHub Pages (`pages.yml`) | Cada cambio en `main` y a mano | `PUBLICAR_PAGES = true` |
| Actualizar datos (`datos.yml`) | Lunes 06:17 UTC y a mano | `DATOS_AUTOMATICOS = true` (a mano funciona siempre) |

Para activar la publicación: Settings → Pages → Source: **GitHub Actions**, y crear la variable `PUBLICAR_PAGES` con valor `true`.
Con repositorio privado, Pages exige un plan de pago; con repositorio público, Pages y Actions son gratuitos.

## Qué se actualiza solo y qué a mano
| Fuente | Ficheros | Cómo |
|--------|----------|------|
| Eurostat | `historico.json` | Automático: `scripts/data/actualizar-series.py` |
| INE · EPA (paro, ocupación, horas) | `calidad.json` | Automático: `scripts/data/actualizar-ine.py` |
| Seguridad Social · pensiones | `calidad.json` | Automático: `scripts/data/actualizar-pensiones.py` |
| Inventario de fuentes | `docs/DATA-SOURCES.md` | Automático: `scripts/data/inventario-fuentes.mjs` |
| INE · censo y Atlas de renta; SEPE; Hacienda | `territorios.json`, `renta-municipal.json`, `paro-municipal.json`, `deuda-municipal.json` | Una vez al año, con los scripts de `scripts/data/` y los ficheros publicados |
| Banco de España, MIVAU, OIReScon, IGAE (informes en PDF) | `vivienda.json`, `detalle-gasto.json` | A mano |
| Contenido editorial y parámetros legales | `contrastes.json`, `compromisos.json`, `auditoria.json`, `docs/PARAMETROS-VERIFICADOS.md` | A mano, con fecha de revisión |

La página **Estado de los datos** del Observatorio (`#/estado-datos`) señala las series que llevan más tiempo del habitual sin actualizarse.

## Publicar una versión

Lista de comprobación para la 0.1.0 (y siguientes). Los pasos marcados con (R) solo los puede hacer la persona responsable del repositorio.

1. **Comprobación completa** en local o en CI, sin errores:
   ```bash
   npm ci && npm run format:check && npx nx run-many -t lint typecheck test build
   python -m unittest discover -s scripts/data -p 'test_*.py'
   npm run build:pages && npm run serve:pages   # revisar el portal y varias herramientas en móvil y escritorio
   ```
2. **Datos al día**: ejecutar «Actualizar datos» (o los scripts de `scripts/data/`) y revisar la página «Estado de los datos».
3. **Revisión antes de abrir el repositorio** (R):
   - El historial de git muestra el nombre y el correo de cada autor de commit.
   - Los ficheros de `data/` y `docs/fuentes/` deben poder publicarse (datos oficiales o contenido propio).
4. **Fusionar la rama de trabajo en `main`** (R), por pull request.
5. **Hacer público el repositorio** (R): Settings → General → Danger Zone → Change visibility.
6. **Activar Pages** (R): Settings → Pages → Source: **GitHub Actions**; Settings → Secrets and variables → Actions → Variables:
   `PUBLICAR_PAGES = true` y, para la actualización semanal, `DATOS_AUTOMATICOS = true`.
7. **Etiqueta y notas de la versión** (R): etiqueta `v0.1.0` sobre `main` y release con el apartado 0.1.0 de `CHANGELOG.md`.
8. **Comprobar el sitio publicado**: `https://<usuario>.github.io/<repositorio>/portal/`, instalación como app y uso sin conexión.

## Vista previa al compartir (Open Graph)
- `scripts/build-pages.mjs` añade a la raíz y a cada app las etiquetas Open Graph y Twitter con URL absolutas y la canonical.
  La dirección pública se define en un solo sitio, la constante `SITIO` (o la variable de entorno `SITIO_URL`).
- Las imágenes (PNG de 1200 × 630) están versionadas en `apps/<app>/public/og.png`; la de la raíz es la del portal. Se regeneran a mano
  cuando cambia el nombre, la frase del catálogo o el icono de una herramienta: `node scripts/og/generar-og.mjs`
  (con Playwright; si su Chromium no es el instalado, `CHROMIUM=/ruta/a/chromium node scripts/og/generar-og.mjs`).
- El build comprueba que todas las páginas llevan las etiquetas y su imagen, y falla si falta algo.
- Para ver cómo queda un enlace antes de publicarlo en LinkedIn: su Post Inspector (necesita la página ya publicada).
