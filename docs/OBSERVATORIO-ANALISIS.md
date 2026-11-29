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

La persona responsable aportó unos veinte gráficos de referencia (galería filtrable por etiquetas e infografías sobre pensiones,
salarios, vivienda, fiscalidad e inmigración). Sirven como **referencia de formato**. Sus cifras (muchas son estimaciones,
extrapolaciones o simulaciones para 2027–2050, o proceden de fuentes secundarias) **no** son datos verificados del proyecto y no se copian.

### Patrones que se adoptan (componente de `libs/ui` → análisis del catálogo)

| Patrón visto | Componente | Dónde encaja | Cautela |
|--------------|------------|--------------|---------|
| Titular con cifra grande + gráfica sencilla + fuentes y matices al pie | Tarjeta de cifra destacada + gráfica | Nivel 1 de todos los análisis | El titular se genera con plantilla a partir de los datos, nunca se escribe a mano |
| Varias series en índice base 100 (p. ej., salario frente a productividad, pensión, vivienda) con la variación final rotulada | Líneas comparativas base 100 | Salarios e inflación, vivienda y salarios, pensiones y salarios, productividad | Mismo deflactor en las series que se comparan, o explicar si es distinto |
| Zona sombreada entre dos series | Brecha acumulada | Hogares frente a viviendas; ahorro frente a entrada | La brecha es un cálculo propio: se rotula así |
| Barras pareadas «% del número» frente a «% del coste» por tramo | Barras agrupadas | Coste de la revalorización por tramo de pensión | Tramos y fuentes declarados |
| Barra apilada «¿de dónde viene el aumento?» con tabla | Barras apiladas / descomposición | Variación del gasto en pensiones (revalorización, número, efecto sustitución) | Solo con descomposición publicada o fórmula documentada |
| Barras divergentes de variación en puntos de PIB | Barras simples con signo | Evolución de la recaudación por impuestos (Eurostat `gov_10a_taxag`, aún no está en `data/`) | Colores neutros para el signo: no se pinta la subida como buena o mala |
| Anillo de proporción | Distribución | Composición de un total | Solo para dos o tres partes; si hay estimación, se marca |
| Escalones de ahorro acumulado frente a capital exigido, con meses pendientes | Antes/después y brecha | Ahorro acumulado frente a entrada necesaria (con `@ca/calculators`) | Es una **simulación**: los supuestos (m², tasa de ahorro, entrada) son editables y visibles |
| Curva de tipo efectivo de IRPF por salario en dos años, con punto seleccionable | Líneas comparativas interactivas | IRPF a igual salario real en distintos años | Necesita parámetros verificados de cada año; hoy solo los de 2026 |
| Proyección rayada o con línea discontinua tras los datos observados | Clase de valor `proyeccion`/`simulacion` en todas las gráficas | Cualquier serie con proyección | La parte simulada nunca se dibuja igual que la observada |
| Perfil por edad: gasto recibido frente a impuestos pagados | Pirámide / perfil por edad | Fase posterior (proyección del gasto hasta 2050) | Metodología compleja (cuentas de transferencias nacionales): solo con fuente que publique el reparto |

### Lo que no se adopta
- **Tramos sombreados por legislatura** o períodos con nombre político («1.ª legislatura de…»): sugieren atribución al gobierno.
  Se pueden marcar hechos fechados y neutrales (entrada en vigor de una norma, inicio de la pandemia) desde una lista con fuente,
  con la nota «marcar un hecho no implica que cause el cambio».
- **Coste de oportunidad** («¿qué otras políticas podrían financiarse?»): elegir las alternativas es una opinión política.
- **Titulares valorativos** («El coste laboral sube. El salario neto real cae.»): se prefiere la forma descriptiva y con periodo explícito.
- **Ejes que no empiezan en cero** en barras; en líneas se permiten si se indica en la propia gráfica («escala desde…»).
- **Doble eje vertical**: solo si no hay alternativa, y con ambas escalas rotuladas; preferible índice base 100 o dos paneles.
- Proyecciones o extrapolaciones propias presentadas junto a datos oficiales sin distinguir la clase de valor.

### Series que piden estos ejemplos (no están en `data/`)
INE ETCL (salario y coste laboral trimestral), IPC general, ECH/ECP y proyecciones de hogares, EPA, Contabilidad Nacional
(productividad y horas), pensión media (Seguridad Social), Eurostat `gov_10a_taxag` (recaudación por impuesto) y parámetros
de IRPF y cotización de años anteriores. Todas necesitan acceso de red a las fuentes oficiales (véase «Bloqueos» en `docs/ESTADO.md`).
