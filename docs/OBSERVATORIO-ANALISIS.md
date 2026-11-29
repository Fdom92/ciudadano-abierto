# Observatorio España: análisis visuales interpretativos

Encargo de la persona responsable (29/11/2026). Amplía la migración de Observatorio España (paso 4 de `docs/ESTADO.md`):
además de consultar estadísticas, la herramienta ha de **interpretar** varios indicadores oficiales a la vez para responder
preguntas concretas, sin orientar políticamente.

## 1. Requisitos

### Estructura
- Se conservan las cinco secciones de la v10 (`legacy/observatorio-v10/web/interfaz.js`, `titles`):
  Situación de España (`inicio`), Dinero público (`cuentas`), Gestión de gobiernos (`politicas`), Elecciones (`electoral`), Territorios (`territorios`).
- **Situación de España** pasa a tener como contenido principal los análisis, agrupados por temática: primero los más relevantes de cada
  categoría y, a continuación, la opción de desplegar los demás.
- Galería general de análisis con filtros por temática, fecha y tipo de información.
- Cada análisis vive en su sección (p. ej., «cada 100 euros de gasto» en Dinero público) y se puede encontrar con el buscador global.
- Los indicadores individuales (hoy «Indicadores históricos», ruta `datos`) se conservan como información complementaria desplegable.
- Sin información duplicada ni desplazamientos innecesarios.

### Tres niveles de profundidad
1. **Resumen ciudadano**: pregunta en lenguaje natural, dato principal destacado, gráfica simplificada, interpretación breve.
2. **Análisis completo**: gráfica interactiva ampliada, comparación de indicadores, selección de periodos, explicación,
   contexto histórico, limitaciones metodológicas.
3. **Evidencias**: indicadores originales, valores exactos, tablas, fuentes oficiales, fórmulas y metodología, fecha de actualización.

### Rigor
- Distinguir visualmente cinco clases de cifra: **dato oficial**, **cálculo propio reproducible**, **estimación**, **proyección** y **simulación**.
- Comparar periodos y unidades equivalentes; euros constantes para el poder adquisitivo.
- Diferenciar correlación y causalidad; no atribuir automáticamente una variación al gobierno de turno.
- Sin colores de partido para sugerir que algo es bueno o malo.
- No inventar datos ni rellenar huecos (ni interpolar sin decirlo).
- Integridad institucional: distinguir investigación, condena, absolución, archivo y sanción administrativa; nunca rankings de partidos por recuento.
- No recomendar candidaturas.

### Visualizaciones (componentes reutilizables en `libs/ui`)
Líneas comparativas, barras simples y agrupadas, barras apiladas, distribución, antes/después, índice base 100,
pirámide demográfica, brecha acumulada y tarjetas de cifra destacada. Responsive, accesibles (tabla equivalente y texto alternativo)
y exportables como imagen (SVG → PNG en el navegador, sin servicios externos).

### Arquitectura
Motor **declarativo**: cada análisis es una configuración (id, título, descripción, categoría, preguntas, indicadores, transformaciones,
tipo de gráfica, interpretación, limitaciones, fuentes, fecha). Las gráficas se generan a partir de las series de `data/`, sin duplicarlas.
Las preguntas alimentan el buscador local (`libs/search`). Todo estático: Angular, PWA, GitHub Pages y Actions; sin backend ni IA por consulta.

## 2. Diseño técnico previsto

- **`libs/analysis`** (TypeScript puro, con tests):
  - Tipos `AnalysisDefinition`, `SeriesRef` (fichero de `data/` + id de serie) y `ValueKind`
    (`oficial | calculo | estimacion | proyeccion | simulacion`).
  - Transformaciones puras: índice base 100, tasa → índice encadenado, deflactar a euros constantes, cociente, diferencia, brecha acumulada,
    alineación de periodos (solo intersección; nunca rellena huecos), reparto «por cada 100 €».
  - Interpretaciones como **plantillas con cifras calculadas** (p. ej., «entre {inicio} y {fin}, X creció {a} % e Y {b} %»):
    el texto no se escribe a mano con números. Las frases causales quedan prohibidas por diseño.
  - Validador: un análisis no se publica si alguna serie falta, no tiene fuente o no cubre el periodo declarado.
- **`libs/ui`**: los componentes de gráfica reciben datos ya transformados y la clase de cada valor para pintarla (sólido / rayado / discontinuo).
- **Catálogo** en `data/analisis.json` o en TypeScript dentro de la app; se indexa en el buscador.

## 3. MVP: diez análisis y viabilidad con los datos actuales

Revisión de `data/historico.json`, `data/vivienda.json` y `data/cuentas.json` (datos actualizados el 27/11/2026):

| # | Análisis | Series disponibles | Estado |
|---|----------|--------------------|--------|
| 1 | PIB frente a PIB real por habitante | `crecimiento-real` (Eurostat, 2000–2025), `pib-real-habitante` (€ de 2020) | **Viable**: índice base 100 de ambos; 2024–2025 provisionales (`p`) |
| 2 | Salarios frente a inflación | Solo `inflacion-armonizada` | **Pendiente**: falta serie salarial oficial (INE, ETCL o EES) |
| 3 | Precio de vivienda frente a salarios | `precio-vivienda` (índice), `bde-anos-renta`, `ecv-renta-hogar` | **Viable con otro título**: hay renta del hogar, no salario. «Precio de la vivienda frente a la renta de los hogares» |
| 4 | Nuevos hogares frente a viviendas terminadas | `viv-terminadas` | **Pendiente**: falta serie de hogares (INE, Encuesta Continua de Hogares) |
| 5 | Salario bruto frente a neto | `@ca/calculators` (parámetros 2026) | **Viable como simulación 2026**; la serie histórica necesita parámetros de otros años, sin verificar |
| 6 | Ocupación frente a horas trabajadas | — | **Pendiente**: faltan ocupados y horas efectivas (INE EPA o Contabilidad Nacional) |
| 7 | Pensiones frente a salarios | — | **Pendiente**: faltan pensión media (Seguridad Social) y salario medio y mediano (INE) |
| 8 | Cotizaciones frente a gasto en pensiones | `ss-cotizaciones`, `ss-contributivas`, `ss-cobertura` | **Viable con reserva**: la recopilación procede de una fuente secundaria (todoloquepagas.com); conviene sustituirla por liquidaciones oficiales |
| 9 | Cada 100 € de gasto público | `cuentas.json` (Eurostat COFOG `gov_10a_exp`, 2000–2025) | **Viable** |
| 10 | Gasto sanitario frente a resultados asistenciales | `gasto-sanidad`, `espera-medica`, `consulta-no-atendida`, `camas-hospitalarias`, `esperanza-vida` | **Viable** con advertencia de correlación |

Esta sesión en la nube no tiene acceso de red a Eurostat, INE, BOE, AEAT ni Seguridad Social (comprobado el 29/11/2026).
Los análisis pendientes necesitan que `scripts/data/` incorpore esas series desde una máquina o un workflow de GitHub Actions con acceso.

## 4. Material de referencia aportado

Las imágenes que aportó la persona responsable (galería filtrable por etiquetas, infografías de pensiones y salarios, inmigración)
sirven como **referencia de formato**: pregunta o titular, cifra destacada, gráfica sencilla, nota de fuentes y matices.
Sus cifras (incluidas simulaciones para 2027) **no** son datos verificados del proyecto y no se copian.
