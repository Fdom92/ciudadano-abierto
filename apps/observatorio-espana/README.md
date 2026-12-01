# Observatorio España
> ¿Cómo va España? Los datos, explicados.

Datos oficiales del país organizados en pilares (Tu bolsillo, Trabajo, Vivienda, Pensiones, Servicios públicos, Dinero público,
Gobierno y elecciones), con análisis que relacionan varios indicadores, contraste entre fuentes y un buscador de preguntas.

## Cómo funciona
1. Carga los ficheros de `data/` (series históricas, vivienda, cuentas públicas, contrastes…).
2. Cada **pilar** muestra primero un vistazo con los hallazgos más relevantes y deja el resto en «A fondo».
3. Cada **análisis** es una definición declarativa: pregunta, series que usa, cálculo, contraste, matices, método y fuentes. Los tests
   rechazan análisis sin fuentes, sin limitaciones o con lenguaje causal.
4. El **buscador** responde con análisis e indicadores; los datos de municipios enlazan al Observatorio Municipal.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas (inicio, pilares, análisis, datos, cuentas, debate…) | `src/app/pages/` |
| Piezas de interfaz del Observatorio (vista de análisis, hallazgos, buscador, cuaderno) | `src/app/core/` |
| Análisis, pilares, hallazgos y modelos de datos | `libs/observatorio` (ver su README) |
| Motor de análisis | `libs/analysis` |
| Buscador de preguntas | `libs/search/src/lib/observatorio/` y `libs/observatorio/src/lib/buscar-analisis.ts` |

Para añadir un análisis, sigue la receta de `CONTRIBUTING.md`.

## Datos y fuentes
Eurostat, INE, Banco de España, Ministerio de Vivienda, Hacienda, SEPE, BOE y otras fuentes citadas en cada ficha. De dónde sale cada
fichero y cómo se actualiza: `docs/DATA-SOURCES.md`. Criterios de los análisis: `docs/OBSERVATORIO-ANALISIS.md`.

## Límites
- Algunas cifras proceden de fuentes secundarias y se señalan como tales.
- No atribuye automáticamente los cambios a ningún gobierno.

## Desarrollo
`npx nx serve observatorio-espana` · `npx nx test observatorio-espana` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
