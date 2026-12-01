# Arquitectura

## Monorepo
Nx + Angular con componentes independientes, señales y detección de cambios sin zone.js.

```
apps/      portal, 13 herramientas (Angular; no dependen entre sí) y mcp (servidor MCP en Node)
libs/      código compartido (@ca/*)
data/      conjuntos de datos JSON compartidos
scripts/   build-pages.mjs y serve-pages.mjs (sitio), og/ (imágenes al compartir) y data/ (actualización de datos)
docs/      parámetros verificados, fuentes de datos, despliegue, hoja de ruta, estado y documentación del Observatorio
```

## Librerías
Las dependencias van siempre hacia abajo en esta tabla y nunca de una librería a una app (lo comprueba ESLint). `datos` es la carpeta `data/`.

| Librería | Responsabilidad | Depende de |
|----------|-----------------|------------|
| `@ca/utilities` | Formato español (números, euros, fechas), redondeo y tipos comunes (`SourceRef`, `ValueKind`) | — |
| `@ca/storage` | Guardar en el navegador con prefijo `ca:`, exportar, importar y borrar | — |
| `@ca/data-access` | Carga de las series de `data/`, contenido de `data/contenido/`, catálogo de conjuntos de datos y frescura | utilities, datos |
| `@ca/calculators` | Fórmulas puras (IRPF, nómina, préstamos, ahorro, inflación, energía, autónomo…) y lectura de `data/normativa/` | utilities, datos |
| `@ca/analysis` | Motor declarativo de análisis: transformaciones de series y validación de rigor | utilities |
| `@ca/search` | Catálogo de herramientas, buscador tolerante a erratas y buscador del Observatorio | utilities |
| `@ca/observatorio` | Dominio del Observatorio: análisis, pilares, hallazgos, cifras editoriales y modelos de datos | analysis, calculators, data-access, search, utilities |
| `@ca/ui` | Tema, cabecera, marco de herramienta en tres niveles, campos, cifras, fuentes, gráficas, iconos y PWA | utilities, storage |

## Patrones
- **Lógica pura en librerías, con tests**; las apps solo componen la interfaz. Si una regla de cálculo está en una app, es porque solo
  la usa esa app y es contenido (por ejemplo, los requisitos de cada ayuda en `ayudas-a-mi-alcance`).
- **Capa de datos separada** (`data/`, ver `data/README.md`): series, cifras de la ley (`normativa/`, un fichero por tema con sus periodos),
  fichas de contenido (`contenido/`) y cifras editoriales, cada dato con su fuente y fecha. `data/` es un proyecto Nx con la etiqueta
  `type:data`: las librerías pueden leerlo (alias `@ca/datos/*`) y las apps no, así la capa visual siempre pasa por una librería.
  Las cifras de la ley se anotan además en `docs/PARAMETROS-VERIFICADOS.md`; lo no verificado no se usa.
- **Estado con señales** (`signal`, `computed`, `resource`); los campos de `@ca/ui` usan `model()` y actualizan el resultado mientras se escribe.
- **Marco común** (`ca-tool`): pregunta, campos y resultado; «Afinar»; «Cómo lo calculamos» con método y fuentes; siguiente paso.
- **Rutas con «#»** y base relativa para funcionar en cualquier subcarpeta de GitHub Pages.
- **Datos estáticos**: sin servidor ni API de pago. El service worker guarda la app y sus datos para usarla sin conexión.

## Observatorio España
El dominio está en `libs/observatorio` y la app solo lo presenta:
- `analisis/`: un fichero por análisis (pregunta, método, limitaciones, fuentes, cálculo y contraste) con el motor de `@ca/analysis`.
- `pilares.ts`: las pestañas temáticas y qué análisis, series y temas muestra cada una.
- `hallazgos.ts`: elige los datos más relevantes de cada pilar (`docs/OBSERVATORIO-RELEVANCIA.md`).
- `editorial.ts` y `modelos.ts`: tipos de las cifras editoriales (`data/cifras-editoriales.json`) y accesos tipados a los ficheros de `data/`.

El buscador de la versión anterior (V10) se conserva en `libs/search/src/lib/observatorio/` como JavaScript con tipos; sus 27 consultas
de regresión están en `buscador.spec.ts`.

## Servidor MCP
`apps/mcp` reutiliza las librerías (`@ca/calculators`, `@ca/observatorio`, `@ca/search`, `@ca/data-access`) para ofrecer las mismas
respuestas que la web a asistentes compatibles con MCP. Se empaqueta con esbuild en un único fichero (`dist/apps/mcp/main.mjs`).

## Publicación
`scripts/build-pages.mjs` publica toda carpeta de `apps/` con `src/index.html`: copia cada build, los datos una sola vez, genera el
manifiesto y el service worker de cada app, las etiquetas para compartir y las redirecciones de herramientas fusionadas.

## Calidad
`npx nx run-many -t lint typecheck test build` en cada cambio (workflow «Comprobación»), incluidas las consultas de regresión del buscador.
