# @ca/observatorio

Dominio del Observatorio España, sin interfaz: pilares, catálogo de análisis interpretativos, cifras editoriales de la V10
con su fuente y accesos tipados a los ficheros de `data/`. Lo usan la app `observatorio-espana` y el servidor MCP.

- `analisis/`: un fichero por análisis (pregunta, método, limitaciones, fuentes, cálculo y contraste). Guía en `CONTRIBUTING.md`.
- `pilares.ts`: pestañas del Observatorio y qué análisis, series y temas contiene cada una.
- `editorial.ts`: comparativas OCDE, recaudación, AIReF/FEDEA, escenario de la Comisión Europea e hitos.
- `modelos.ts`: tipos y funciones `series(d)`, `contrastes(d)`, `compromisos(d)`…

Tests: `npx nx test observatorio` (calcula todos los análisis con los datos reales y valida sus reglas).
