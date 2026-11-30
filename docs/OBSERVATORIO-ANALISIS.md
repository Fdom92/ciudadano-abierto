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
pirámide demográfica, brecha acumulada y tarjetas de cifra destacada, más los diecinueve tipos del catálogo de la §4. Responsive, accesibles (tabla equivalente y texto alternativo)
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
| 2 | Salarios frente a inflación | `sueldo-mediano`, `sueldo-medio`, `mediana-real` (INE, EPA 2020–2025), `inflacion-armonizada` | **Publicado** (29/11/2026). Corrección: las series salariales estaban en `calidad.json` |
| 3 | Precio de vivienda frente a salarios | `precio-vivienda` (índice), `bde-anos-renta`, `ecv-renta-hogar` | **Viable con otro título**: hay renta del hogar, no salario. «Precio de la vivienda frente a la renta de los hogares» |
| 4 | Nuevos hogares frente a viviendas terminadas | `viv-terminadas` | **Pendiente**: falta serie de hogares (INE, Encuesta Continua de Hogares) |
| 5 | Salario bruto frente a neto | `@ca/calculators` (parámetros 2026) | **Viable como simulación 2026**; la serie histórica necesita parámetros de otros años, sin verificar |
| 6 | Ocupación frente a horas trabajadas | `ocupacion-trimestral`, `horas-efectivas` (INE, EPA 2002–2026) | **Publicado** (29/11/2026), tercer trimestre de cada año |
| 7 | Pensiones frente a salarios | — | **Pendiente**: faltan pensión media (Seguridad Social) y salario medio y mediano (INE) |
| 8 | Cotizaciones frente a gasto en pensiones | `ss-cotizaciones`, `ss-contributivas`, `ss-cobertura` | **Viable con reserva**: la recopilación procede de una fuente secundaria (todoloquepagas.com); conviene sustituirla por liquidaciones oficiales |
| 9 | Cada 100 € de gasto público | `cuentas.json` (Eurostat COFOG `gov_10a_exp`, 2000–2025) | **Viable** |
| 10 | Gasto sanitario frente a resultados asistenciales | `gasto-sanidad`, `espera-medica`, `consulta-no-atendida`, `camas-hospitalarias`, `esperanza-vida` | **Viable** con advertencia de correlación |

Esta sesión en la nube no tiene acceso de red a Eurostat, INE, BOE, AEAT ni Seguridad Social (comprobado el 29/11/2026).
Los análisis pendientes necesitan que `scripts/data/` incorpore esas series desde una máquina o un workflow de GitHub Actions con acceso.

## 4. Catálogo de tipos de gráfica (ejemplos aportados)

La persona responsable aportó unos veinte gráficos como ejemplos del **tipo de gráfica útil para los usuarios**.
Todos los tipos se incorporan al catálogo de componentes de `libs/ui`. Sus cifras (muchas son estimaciones, extrapolaciones
o simulaciones para 2027–2050, o proceden de fuentes secundarias) **no** son datos del proyecto y no se copian;
las imágenes tampoco se guardan en el repositorio, porque son de terceros.

| # | Tipo de gráfica | Ejemplo aportado | Uso en el catálogo | Cómo se aplica el rigor |
|---|-----------------|------------------|--------------------|-------------------------|
| 1 | Galería de análisis con miniaturas y filtro por etiquetas | Galería de gráficos | Galería de Situación de España | Filtros por temática, fecha y tipo de valor |
| 2 | Tarjeta de cifra destacada con titular y frase | Titulares «95,1 %», «6,10 millones», «10.147 M€» | Nivel 1 de todos los análisis | Cifra y frase generadas con plantilla a partir de los datos |
| 3 | Barras «paso a paso» que muestran cómo cambia una comparación al acotar colectivos | Pensiones y salarios en 2027 | Pensión media frente a salario; salario medio frente a mediano | Cada paso declara su criterio y su fuente |
| 4 | Tabla con barras de progreso y columnas antes/después/variación | Pensiones 2027 por clase | Pensiones por tipo y cuantía; revalorización | La columna simulada se rotula como tal |
| 5 | Barras pareadas (% del número frente a % del coste) por tramo | ¿A dónde van los 10.147 M€? | Coste de la revalorización por tramo | Tramos y fuentes declarados |
| 6 | Barras verticales con los últimos periodos en otro estilo | Inmigraciones brutas 2022–2026 | Cualquier serie con estimación o proyección final | El estilo distinto corresponde a la clase de valor |
| 7 | Anillo de proporción | Residentes llegados 2022–2026 | Composición de un total en dos o tres partes | Si la parte es estimada, se marca |
| 8 | Línea con área y valores rotulados | Variación del número de hogares | Series de nivel con pocos puntos | Si el eje no empieza en cero, se indica en la gráfica |
| 9 | Panel de cifra «antes → después» + barra apilada de descomposición + tabla | Pensiones 2027: radiografía del incremento | Variación del gasto en pensiones (revalorización, número, efecto sustitución) | Solo con descomposición publicada o fórmula documentada |
| 10 | Tarjetas de equivalencias de magnitud | Pensiones 2027: 10.000 M€ | Poner una cifra grande en relación con otras partidas | Se compara con partidas oficiales del presupuesto o de la serie de gasto, sin proponer alternativas («equivale al X % de…») |
| 11 | Barras apiladas positivas y negativas con líneas de saldo | Activos netos y transferencias de la Seguridad Social | Fondo de reserva frente a deuda de la Seguridad Social | Fuente y método de cada componente; estimaciones marcadas |
| 12 | Perfil por edad: barras apiladas por encima y por debajo de cero y línea del saldo neto | Gasto y impuestos por edad en 2050 | Proyección del gasto hasta 2050; ciclo vital | Proyección con método publicado |
| 13 | Barras divergentes horizontales (variación en puntos) | Variación de la recaudación 2018–2025 | Evolución de la recaudación por impuesto (Eurostat `gov_10a_taxag`) | Colores neutros para el signo |
| 14 | Línea de diferencia por nivel de renta | Incremento de la presión fiscal 2019 → 2026 | IRPF a igual salario real en distintos años | Parámetros verificados de cada año; euros constantes |
| 15 | Curvas comparativas con punto seleccionable y calculadora | A igual salario real: más IRPF que en 2019 | IRPF y nómina por salario, conectado con `@ca/calculators` | Ídem; previsiones «por verificar» no se usan |
| 16 | Paneles de índice base 100 con brecha sombreada y marcas de hechos | Salario frente a productividad, pensión, componentes y vivienda | Salarios e inflación, productividad, pensiones, vivienda | Mismo deflactor o explicado; marcas de hechos fechados con fuente |
| 17 | Tarjetas de variación acumulada + líneas | El coste laboral sube, el neto real cae | Coste laboral, bruto y neto real | Titular descriptivo con periodo explícito |
| 18 | Escalones de dos magnitudes con brecha anotada (meses pendientes) | Ahorras, pero cada vez estás más lejos | Ahorro acumulado frente a entrada necesaria | Simulación con supuestos editables y visibles |
| 19 | Combinado: líneas de índice + barras acumuladas en segundo eje, con tramo simulado rayado y periodos sombreados | Vivienda y salarios en España | Hogares frente a viviendas, precio frente a salario | Ambas escalas rotuladas; la simulación, rayada y separada de los datos |

### Reglas transversales para todos los tipos
- **Clase de valor siempre visible**: oficial, cálculo propio, estimación, proyección y simulación se dibujan distinto
  (sólido, contorno, rayado y discontinuo) y se explican en la leyenda.
- **Periodos y hechos marcados** (crisis, entrada en vigor de normas, mandatos o legislaturas): se permiten como contexto,
  desde una lista fechada y con fuente, con la nota fija «marcar un periodo no implica que cause el cambio».
  El sombreado es neutro, nunca en colores de partido.
- **Titulares**: se generan desde los datos y con periodo explícito. Pueden ser directos, nunca atribuir causas.
- **Ejes**: barras desde cero; en líneas, si el eje no empieza en cero, se indica. El doble eje lleva ambas escalas rotuladas.
- **Exportación**: cada gráfica se descarga como imagen con título, fuentes, clase de valor y fecha incluidos.

### Series que piden estos ejemplos (no están en `data/`)
INE ETCL (salario y coste laboral trimestral), IPC general, ECH/ECP y proyecciones de hogares, EPA, Contabilidad Nacional
(productividad y horas), pensión media (Seguridad Social), Eurostat `gov_10a_taxag` (recaudación por impuesto) y parámetros
de IRPF y cotización de años anteriores. Todas necesitan acceso de red a las fuentes oficiales (véase «Bloqueos» en `docs/ESTADO.md`).

## 5. Catálogo completo de la biblioteca visual (estado al 30/11/2026)

Formato de cada análisis: **pregunta** como título, **cifra destacada**, **gráfica** (descargable en imagen y CSV, con valores
al pasar el ratón), **explicación breve** generada con los datos, **datos exactos** (tabla y series de origen), **fuentes** y
**limitaciones**. Leyenda: ✅ publicado (identificador) · ◐ aproximación publicada, falta la serie exacta · ⏳ falta la serie oficial.

Las categorías coinciden con `AnalysisCategory`. Cada análisis se muestra en su pilar (`libs/observatorio/src/lib/pilares.ts`).

### Los diez imprescindibles
| Pregunta | Estado |
|----------|--------|
| ¿Somos realmente más ricos que hace diez años? | ✅ `pib-por-habitante` |
| ¿Por qué cuesta cada vez más comprar una vivienda? | ✅ `vivienda-renta` (renta del hogar; falta salario) |
| ¿Construimos suficientes viviendas para los nuevos hogares? | ◐ `poblacion-vivienda` (residentes nuevos por vivienda); ⏳ `hogares-viviendas` (INE, hogares) |
| ¿Cuánto poder adquisitivo pierde o gana un trabajador? | ✅ `salarios-inflacion`, `coste-vida` |
| ¿Pagamos más impuestos por el mismo salario real? | ⏳ parámetros de IRPF y cotización de años anteriores (BOE), sin verificar |
| ¿Hay más empleo o realmente trabajamos más? | ✅ `ocupacion-horas` |
| ¿Cómo evolucionan salarios y pensiones? | ⏳ `pensiones-salarios` (pensión media, Seguridad Social) |
| ¿A dónde va cada euro de nuestros impuestos? | ✅ `cada-100-euros` |
| ¿Crece la población al mismo ritmo que los servicios públicos? | ✅ `poblacion-servicios` |
| ¿Se traduce una mayor recaudación en mejores servicios públicos? | ✅ `recaudacion-servicios` |

### 1. Economía y poder adquisitivo
| Gráfica | Estado |
|---------|--------|
| Salario bruto, neto e inflación | ✅ `salarios-inflacion`, `bruto-neto` (neto solo con parámetros 2026) |
| PIB frente a PIB por habitante | ✅ `pib-por-habitante` |
| Coste laboral frente a salario neto | ◐ `bruto-neto` (cotización empresarial 2026); ⏳ serie ETCL del INE |
| Salario medio frente a mediano | ✅ `salario-medio-mediano` |
| Salarios frente a alimentos, energía y vivienda | ✅ `coste-vida` (alimentos y alquiler); ⏳ energía (IPCA por grupos) |
| Renta real por grupos de edad | ⏳ ECV del INE por edad |
| Productividad frente a salarios | ⏳ Contabilidad Nacional (productividad por hora) |
| Capacidad de ahorro de los hogares | ⏳ tasa de ahorro de los hogares (INE, cuentas trimestrales) |

### 2. Vivienda y emancipación
| Gráfica | Estado |
|---------|--------|
| Nuevos hogares frente a viviendas terminadas | ◐ `poblacion-vivienda`; ⏳ hogares (INE) |
| Precio de vivienda frente a salario real | ✅ `vivienda-renta` |
| Ahorro acumulado frente a entrada necesaria | ⏳ ahorro por edad y precio medio por vivienda |
| Precio del alquiler frente a salario neto | ◐ contraste de sobrecarga de inquilinos en `vivienda-renta`; ⏳ alquiler medio (SERPAVI nacional) |
| Años de salario necesarios para comprar | ◐ `bde-anos-renta` (solo cuatro trimestres) |
| Edad de emancipación en España y Europa | ⏳ Eurostat `yth_demo_030` |
| Vivienda protegida frente a vivienda libre | ✅ `vivienda-protegida` |
| Ocupación ilegal, desahucios e impagos | ⏳ CGPJ (lanzamientos) y Ministerio del Interior; solo hay `atrasos-vivienda` |
| Alquiler disponible frente a demanda | ⏳ sin fuente oficial identificada |

### 3. Empleo y calidad laboral
| Gráfica | Estado |
|---------|--------|
| Ocupados frente a horas efectivas | ✅ `ocupacion-horas` |
| Paro EPA frente a paro registrado | ⏳ serie nacional mensual del SEPE |
| Fijos discontinuos activos e inactivos | ✅ `fijos-discontinuos` (fuente secundaria UGT, señalada) |
| Temporalidad frente a parcialidad involuntaria | ✅ `temporalidad-parcialidad` |
| Empleo público frente a privado | ⏳ EPA por sector (INE) |
| Paro juvenil frente a media europea | ✅ `paro-europa` |
| Horas perdidas por incapacidad temporal | ⏳ ETCL del INE |
| Autónomos: ingresos, costes y cotizaciones | ⏳ datos agregados de autónomos (Seguridad Social, AEAT); hay calculadora en Mi Autónomo |

### 4. Pensiones y equilibrio generacional
| Gráfica | Estado |
|---------|--------|
| Pensión media frente a salario medio y mediano | ⏳ `pensiones-salarios` |
| Evolución real de pensiones y salarios | ⏳ pensión media (Seguridad Social) |
| Cotizaciones frente a gasto contributivo | ✅ `cotizaciones-pensiones` (fuente secundaria señalada) |
| Fondo de reserva frente a deuda de la Seguridad Social | ⏳ informes del Fondo de Reserva y del Banco de España |
| Trabajadores por pensionista | ⏳ afiliación media y número de pensiones (Seguridad Social) |
| Coste de la revalorización por tramo de pensión | ⏳ distribución de pensiones por cuantía |
| Pensiones por tipo y cuantía | ⏳ estadística de pensiones (Seguridad Social) |
| Proyección del gasto hasta 2050 | ◐ cifras de la AIReF en el pilar Pensiones; ⏳ serie anual de proyección |

### 5. Fiscalidad y dinero público
| Gráfica | Estado |
|---------|--------|
| IRPF a igual salario real en distintos años | ⏳ parámetros de IRPF de años anteriores (BOE) |
| Recaudación desglosada por impuestos | ✅ `recaudacion-impuestos` (2025); ⏳ serie histórica (Eurostat `gov_10a_taxag`) |
| Destino de cada 100 € de gasto | ✅ `cada-100-euros` |
| Gasto público real por habitante | ✅ `gasto-real-habitante` |
| Presupuesto frente a ejecución | ✅ `presupuesto-ejecucion` (Estado, 2025) |
| Deuda pública e intereses | ✅ `deuda-intereses` |
| Fondos europeos recibidos, adjudicados y ejecutados | ⏳ datos del Plan de Recuperación (Hacienda) |
| Subvenciones por beneficiario y finalidad | ◐ subvenciones del BOE en «Dinero público»; ⏳ BDNS completa |
| Coste de altos cargos y asesores | ◐ plantillas de 2025 en «Dinero público»; ⏳ serie anual |

### 6. Inmigración y demografía
| Gráfica | Estado |
|---------|--------|
| Inmigración, emigración y saldo migratorio | ✅ `crecimiento-poblacion` (saldo); ⏳ entradas y salidas por separado (INE, EM) |
| Residentes por nacionalidad y lugar de nacimiento | ⏳ INE, Estadística Continua de Población |
| Inmigración regular e irregular | ⏳ Ministerio del Interior (llegadas irregulares); fuentes distintas, a presentar por separado |
| Crecimiento poblacional frente a construcción | ✅ `poblacion-vivienda` |
| Población frente a recursos sanitarios y educativos | ✅ `poblacion-servicios` |
| Afiliación por nacionalidad | ⏳ Seguridad Social |
| Natalidad frente a mortalidad | ◐ `crecimiento-poblacion` (crecimiento natural por diferencia); ⏳ nacimientos y defunciones (INE, MNP) |
| Pirámide de población actual y futura | ⏳ INE, población por edad y proyecciones |
| Emigración de españoles por edad | ⏳ INE, Estadística de Migraciones |

### 7. Sanidad, educación y bienestar
| Gráfica | Estado |
|---------|--------|
| Gasto sanitario frente a listas de espera | ✅ `sanidad-resultados` |
| Médicos y enfermeros por habitante | ◐ último dato OCDE en `poblacion-servicios`; ⏳ serie anual |
| Gasto educativo frente a resultados | ✅ `educacion-europa` (abandono), `recaudacion-servicios` |
| Pobreza infantil en España y Europa | ⏳ Eurostat `ilc_peps01n` por edad |
| Dificultad para llegar a fin de mes por edad | ⏳ ECV del INE |
| Ayudas familiares por hijo frente a otros países | ◐ `gasto-familia` (% del PIB) entre los indicadores; ⏳ gasto por hijo |
| Gasto en dependencia frente a beneficiarios | ⏳ IMSERSO (SISAAD) |
| Pobreza antes y después de transferencias | ⏳ Eurostat `ilc_li10` |

### 8. Corrupción y calidad institucional
| Gráfica | Estado |
|---------|--------|
| Índice de percepción de la corrupción | ✅ `corrupcion-percepcion` |
| Casos judiciales por partido y estado procesal | ⏳ no hay un registro oficial único; exige un método documentado y revisión antes de publicarlo |
| Dinero defraudado acreditado frente a recuperado | ⏳ memorias de la Fiscalía y del Tribunal de Cuentas |
| Contratos públicos con un único licitador | ◐ concurrencia trimestral en «Dinero público»; ⏳ Single Market Scoreboard |
| Tiempo de resolución judicial | ⏳ CGPJ y Cuadro de Indicadores de la Justicia de la UE |
| Compromisos frente a cumplimiento documentado | ◐ expedientes en «Gobierno y elecciones» (muestra parcial, no representativa) |

**Recuento**: 24 análisis publicados (10 iniciales + 14 nuevos), 2 pendientes con definición. De las 65 gráficas del catálogo,
22 están cubiertas, 12 tienen una aproximación y 31 esperan una serie oficial que hay que descargar.
