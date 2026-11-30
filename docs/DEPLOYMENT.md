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
lunes ──► «Actualizar datos» descarga Eurostat e INE ──► pull request ──► revisión ──► fusión en main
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
| INE · censo y Atlas de renta; SEPE; Hacienda | `territorios.json`, `renta-municipal.json`, `paro-municipal.json`, `deuda-municipal.json` | Una vez al año, con los scripts de `scripts/data/` y los ficheros publicados |
| Banco de España, MIVAU, OIReScon, IGAE (informes en PDF) | `vivienda.json`, `detalle-gasto.json` | A mano |
| Contenido editorial y parámetros legales | `contrastes.json`, `compromisos.json`, `auditoria.json`, `docs/PARAMETROS-VERIFICADOS.md` | A mano, con fecha de revisión |

La página **Estado de los datos** del Observatorio (`#/estado-datos`) señala las series que llevan más tiempo del habitual sin actualizarse.
