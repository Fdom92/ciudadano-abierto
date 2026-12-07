# Observatorio Municipal: carga por partes y comparar dos municipios (versión 1.5, bloque 3)

## Por qué
Hoy la herramienta descarga `territorios.json` entero (1,3 MB; 235 KB comprimido) antes de poder buscar, y al elegir un municipio
descarga paro, deuda y renta de toda España (1,5 MB más). El objetivo del proyecto es unos 80 KB por herramienta
(`docs/ROADMAP.md`, «Rendimiento»). Además, la hoja de ruta de la herramienta pide comparar dos municipios.

## Objetivos
- Buscar con un índice ligero (~96 KB comprimido) y, al elegir un municipio, descargar solo su provincia y unas medias precalculadas.
- Mismas cifras y frases que hoy (los cálculos propios no cambian).
- Comparar dos municipios lado a lado, con enlace compartible.

## No objetivos
- Cambiar las fuentes, los scripts anuales (`territorios.py`, `finanzas-territoriales.py`) ni los ficheros que usan otras apps
  (Observatorio España y el servidor MCP siguen leyendo `territorios.json` y compañía).

## Antiobjetivos
- Que los ficheros derivados se desincronicen de sus fuentes sin que nadie lo note.
- Rellenar huecos o redondear distinto al comparar.

## Diseño (decisiones de la persona que lo construye; la responsable dio vía libre)
- **Ficheros derivados** en `data/municipios/`, generados por `scripts/data/municipios-por-partes.mjs` a partir de `territorios.json`,
  `paro-municipal.json`, `deuda-municipal.json` y `renta-municipal.json`:
  - `indice.json`: `{ provincias: { "28": ["Madrid", "Comunidad de Madrid"] …}, municipios: [["28079", "Madrid", "28", 3527924], …] }`
    (código INE, nombre, provincia, última población).
  - `pr-28.json` (uno por provincia): para cada municipio, su población, paro, deuda y renta, con las mismas formas que hoy.
  - `medias.json`: renta media y deuda por habitante por año, de cada provincia y de España, con las funciones actuales
    (`rentaMedia`, `deudaPorHabitante`), que pasan a `libs/` o al script sin cambiar la fórmula.
- **Sincronía**: un test regenera los derivados en memoria y los compara con los del repositorio; si alguien actualiza las fuentes
  y no ejecuta el script, el test falla con el comando que hay que ejecutar.
- **Carga**: `fetchDataset` acepta un nivel de carpeta (`municipios/pr-28`). El índice se carga al abrir; la provincia y las medias, al elegir.
- **Comparar**: botón «Comparar con otro municipio» en la ficha; segundo buscador; URL `?m=MU-28079&c=MU-08019`. Tabla con las dos
  columnas (población, paro registrado, renta media por habitante, deuda por habitante), cada cifra con su año, y gráfica de renta media
  con las dos series. Si los años no coinciden, se dice. Quitar la comparación vuelve a la ficha sola.

## Enfoques considerados
- **Derivados en el repositorio + test de sincronía (elegido)**: funciona igual en local, en GitHub Pages y como datos abiertos.
- Generarlos al compilar: no quedarían en `data/` como datos abiertos y el servidor de desarrollo necesitaría otro paso.
- Partir solo por provincia, sin índice: la búsqueda necesitaría descargar todas las provincias.
