# @ca/observatorio

Dominio del Observatorio España, sin interfaz: análisis, pilares, hallazgos, cifras editoriales y accesos tipados a los ficheros de
`data/`. Lo usan la app `observatorio-espana` y el servidor MCP.

## Ficheros
| Fichero | Qué contiene |
|---------|--------------|
| `analisis/` | Un fichero por análisis (pregunta, palabras de búsqueda, método, limitaciones, fuentes, cálculo y contraste) y `index.ts` con la lista |
| `analisis/comun.ts` | Utilidades compartidas por los análisis (leer una serie, filas de contraste…) |
| `pilares.ts` | Las pestañas temáticas: qué análisis, series y temas muestra cada una |
| `hallazgos.ts` | Elige y ordena los datos más relevantes de cada pilar (`docs/OBSERVATORIO-RELEVANCIA.md`) |
| `buscar-analisis.ts` | Encuentra el análisis que responde a una pregunta escrita |
| `percepcion.ts` | Barómetro del CIS: preocupaciones y principales problemas |
| `editorial.ts` | Tipos de las cifras editoriales de `data/cifras-editoriales.json` (comparativas, recaudación, escenarios, hitos) y `PRIORIDAD` |
| `modelos.ts` | Tipos de los ficheros de `data/` y funciones para leerlos (`series(d)`, `contrastes(d)`…) |

## Cómo añadir un análisis
Receta completa en `CONTRIBUTING.md`. En corto: copia un análisis parecido de `analisis/`, rellénalo, añádelo a `analisis/index.ts` y a
su pilar en `pilares.ts`, y pasa los tests. El buscador y el servidor MCP lo encuentran solos por su pregunta y sus palabras de búsqueda.

## Tests
`npx nx test observatorio`: calcula todos los análisis con los datos reales y comprueba sus reglas.
