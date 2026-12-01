# @ca/data-access

Carga de los ficheros de `data/` (publicados en `datos/` del sitio) y catálogo de conjuntos de datos.

## Ficheros
| Fichero | Qué contiene |
|---------|--------------|
| `datasets.ts` | Catálogo de conjuntos de datos: id, título, fuente y fichero (`DATASETS`) |
| `fetch.ts` | `fetchDataset`: descarga un fichero y avisa con un error claro si falta o está mal formado |
| `historico.ts` | Tipos de `historico.json`, `dataBaseUrl` (dónde están los datos en cada entorno) y `serieComoMapa` |
| `frescura.ts` | Si una serie está al día, hay que revisarla o es antigua, según su periodicidad y el retraso habitual de publicación |

Para añadir un conjunto de datos: el fichero en `data/` (con fuente y fecha en cada serie), su entrada en `DATASETS` y, si una app debe
usarlo sin conexión, en `DATOS_APP` de `scripts/build-pages.mjs`. De dónde sale cada fichero: `docs/DATA-SOURCES.md`.

## Tests
`npx nx test data-access`
