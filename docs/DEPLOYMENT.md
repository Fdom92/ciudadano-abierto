# Despliegue

## Sitio estático
```bash
npm ci
npm run build:pages     # compila las 16 apps y genera dist/site/
npm run serve:pages     # prueba local en http://localhost:4300
```

`dist/site/` contiene:
- una carpeta por app (`portal/`, `mi-nomina/`…), con base relativa y rutas con «#»;
- `datos/` con los JSON compartidos (una sola copia; las apps los leen en `../datos/`);
- en cada app, `manifest.webmanifest`, `icon.svg` y `sw.js` (PWA: instalable y utilizable sin conexión);
- `index.html` (redirige al portal), `404.html` y `.nojekyll`.

## GitHub Pages
1. Settings → Pages → Source: **GitHub Actions**. Con repositorio privado, Pages requiere un plan de pago de GitHub.
2. Actions → «Publicar en GitHub Pages» → Run workflow.

## Datos
- «Actualizar datos de Eurostat» (manual) descarga `historico.json`, comprueba que no falten series y abre una pull request para revisarla.
- El resto de colecciones se actualizan con los scripts de `scripts/data/` a partir de ficheros descargados de cada fuente.
