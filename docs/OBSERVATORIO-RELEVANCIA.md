# Observatorio España: cómo se elige lo más relevante

Cada pestaña empieza por **«Lo más relevante»**: de todas las interpretaciones posibles con los datos del pilar, las que más
información útil dan al ciudadano. Implementación: `libs/observatorio/src/lib/hallazgos.ts` (pruebas en `hallazgos.spec.ts`);
vista: `apps/observatorio-espana/src/app/core/hallazgos-view.ts`.

## Candidatos
- **Cruces de datos**: cada análisis publicado del pilar (`libs/observatorio/src/lib/analisis/`), que relaciona varios indicadores.
- **Lecturas de cada indicador** del pilar; se queda la de mayor puntuación:
  - *Cambio en cinco años* (mismo periodo cinco años antes);
  - *Frente a Europa* (último dato de España y de la UE-27);
  - *Récord* (máximo o mínimo de una serie con al menos 10 datos);
  - *Frente a su media*, para tasas de variación (inflación, precios), en lugar del cambio en cinco años.
- Un indicador que ya explica un análisis del pilar (`SERIES_DE_ANALISIS`) no se repite como lectura suelta.

## Puntuación (0–10)
| Criterio | Puntos | Regla |
|---|---|---|
| Impacto | 0–3 | Tabla `INDICADORES` e `IMPACTO_ANALISIS`: 3 bolsillo, empleo, vivienda y salud; 2 servicios y protección; 1 macroeconomía y cuentas públicas |
| Magnitud | 0–3 | Porcentajes: 0,8 / 2 / 5 puntos. Resto: 4 / 10 / 20 % de diferencia relativa. Récord: 2. Análisis: distancia final entre las dos primeras series de su gráfica principal (o cambio si solo hay una) |
| Cruce | 0–2 | Análisis: organismos distintos entre sus fuentes (2 → 1 punto, 3 o más → 2). Frente a Europa: 1 |
| Actualidad | 0–2 | Al día 2, por revisar 1, antigua 0 (regla de frescura de `@ca/data-access`) |

## Selección
Se destacan las que llegan a **6 puntos**, con un mínimo de **4** y un máximo de **8** por pilar (`SELECCION`). El resto queda
plegado en «Otras interpretaciones». Arriba, un resumen de una línea por hallazgo; debajo, cada hallazgo con su gráfica, su
puntuación desglosada, sus fuentes y el enlace al dato o al análisis completo.

## Sentido
«Mejora» o «Empeora» según la tabla `INDICADORES` (en qué sentido es mejor cada indicador para las personas). Cuando no hay un
sentido claro (gasto o impuestos en % del PIB, población, migración), la lectura se muestra como contexto. Los cruces de datos se
interpretan en su propio texto.

## Cómo cambiarlo
- Añadir un indicador a un pilar: `libs/observatorio/src/lib/pilares.ts` y su sentido e impacto en `INDICADORES`.
- Añadir un cruce de datos: un análisis nuevo (ver `CONTRIBUTING.md`) y su impacto en `IMPACTO_ANALISIS`.
- Cambiar umbrales: `magnitud()` y `SELECCION`, con sus pruebas.
