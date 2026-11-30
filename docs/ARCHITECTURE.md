# Arquitectura

## Monorepo
Nx + Angular 22 con componentes independientes, señales y detección de cambios sin zone.js.

```
apps/      portal y 15 herramientas (Angular; no dependen entre sí) y mcp (servidor MCP en Node)
libs/      código compartido (@ca/*)
data/      conjuntos de datos JSON compartidos
scripts/   build-pages.mjs, serve-pages.mjs y scripts/data/ (actualización de datos)
legacy/    Observatorio España V10, solo como referencia (excluido de Nx y ESLint)
docs/      especificación, estado, parámetros verificados y documentación
```

## Librerías
| Librería | Responsabilidad | Depende de |
|----------|-----------------|------------|
| `@ca/utilities` | Formato español, tipos comunes (`SourceRef`, `ValueKind`) | — |
| `@ca/storage` | Almacenamiento local con prefijo `ca:`, exportar, importar y borrar | — |
| `@ca/data-access` | Carga de `datos/*.json` y catálogo de conjuntos de datos | utilities |
| `@ca/calculators` | Cálculos puros (IRPF, nómina, préstamos, ahorro, inflación, energía, autónomo…) y parámetros 2026 | utilities |
| `@ca/analysis` | Motor declarativo de análisis: transformaciones puras, validación de rigor | utilities |
| `@ca/observatorio` | Dominio del Observatorio: análisis, pilares, cifras editoriales y modelos de datos | analysis, calculators, data-access, search, utilities |
| `@ca/search` | Catálogo de herramientas, buscador tolerante y buscador del Observatorio (V10) | utilities |
| `@ca/ui` | Tema, estructura común, campos, cifras, fuentes, gráficas exportables y registro de la PWA | utilities, storage |

## Patrones
- **Lógica pura en librerías con tests**; las apps solo componen interfaz.
- **Estado con señales** (`signal`, `computed`, `resource`); formularios con `model()` en componentes de `@ca/ui`.
- **Rutas con «#»** y base relativa para funcionar en cualquier subcarpeta de GitHub Pages.
- **Datos estáticos**: sin servidor ni API de pago. El service worker guarda la app y los datos para usarla sin conexión.
- **Observatorio**: pilares definidos en `core/pilares.ts`; análisis en `core/analyses.ts` (pregunta, método, limitaciones,
  fuentes, cálculo y contraste); cifras editoriales de la V10 en `core/editorial.ts`; buscador de la V10 portado como JS con tipos.

## Servidor MCP
`apps/mcp` reutiliza las librerías (`@ca/calculators`, `@ca/observatorio`, `@ca/search`, `@ca/data-access`) para ofrecer las mismas
respuestas que la web a asistentes compatibles con MCP. Se empaqueta con esbuild en un único fichero (`dist/apps/mcp/main.mjs`).

## Calidad
`npx nx run-many -t test build lint typecheck` y `node legacy/observatorio-v10/scripts/test-search.mjs` (27 consultas) en cada cambio (workflow «Comprobación»).
