# Cambios

## 1.5.0 · todo lo previsto hasta la 1.4, en una versión (08/12/2026)

### Catálogo de series y herramientas que lo usan
- **Catálogo de metadatos** (`data/catalogo-series.json`): cada serie dice si es un nivel, una tasa, un índice, un porcentaje o un recuento,
  en euros corrientes o constantes, con su frecuencia y familia. `puedeDeflactar` y `puedeIndexar` (`@ca/analysis`) impiden combinar
  series que no casan, y un test exige que toda serie tenga entrada.
- **30 series nuevas**: 11 grupos de gasto del IPCA (con alimentos, que ya estaba, son los 12), energía, servicios, inflación subyacente
  e índice general (Eurostat); renta mediana por edad, tasa de sustitución de las pensiones, pobreza y AROPE por edad y salario bruto y
  neto de un soltero (Eurostat); salario medio y mediano
  anual de la Encuesta de Estructura Salarial, 2008–2024 (INE); y pensión media y de jubilación a 1 de diciembre desde 2008 (Seguridad
  Social, `actualizar-pensiones-historico.py`).
- **Mi Poder Adquisitivo**: «¿Con qué precios?» elige la cesta (alimentos, vivienda, transporte…) y una tabla muestra el resultado con
  cada grupo de gasto.
- **Observatorio España**: «Pensiones y salarios» se rehace con la pensión media a 1 de diciembre y el salario de la EES (2008–2024), y
  llega «Poder adquisitivo: depende de la medida» (seis medidas de ingresos, tres deflactores, mismo periodo para todas).
- **A igual salario real**: IRPF y cotización de **2019** leídos en el BOE (versiones consolidadas de la Ley 35/2006 y el RD 439/2007,
  y la Orden TMS/83/2019). El análisis `irpf-salario-real` del Observatorio compara siete salarios con las reglas de 2019 y las de hoy,
  y Mi Nómina añade «Con el mismo sueldo real en 2019» bajo el desglose (misma edad y familia; no con retribución flexible). Ya no queda
  ningún análisis pendiente con definición.

### Observatorio Municipal
- **Carga por partes**: para buscar basta un índice ligero (unos 98 KB comprimido, antes 235 KB), y al elegir un municipio se descarga
  solo su provincia (24 KB como mucho, comprimido) y unas medias precalculadas, en lugar de paro, renta y deuda de toda España (1,5 MB).
  Los ficheros están en `data/municipios/`, se generan con `scripts/data/municipios-por-partes.mts` y un test avisa si se desincronizan.
- **Comparar dos municipios**: población, paro registrado, renta media y deuda por habitante lado a lado, cada cifra con su año, y la
  renta de los dos en una gráfica. Enlace compartible (`?m=…&c=…`).

### ¿Qué hago si…?
- **Itinerarios** en la portada: «Tengo un hijo», «Me quedo en paro» y «Me independizo». Cada uno encadena, por fases, los derechos (con
  su artículo de la ley), las guías de trámites y las herramientas que tocan; no añade cifras ni requisitos propios
  (`data/contenido/itinerarios.json`, y un test comprueba que cada paso remite a una ficha que existe).

### Más ayudas y contenido verificado
- **Ayudas a mi Alcance**: subsidio por desempleo (LGSS, arts. 274 a 278: acceso con 90 días cotizados, límite de rentas del 75 % del
  salario mínimo, duración según lo cotizado y cuantía en euros), pensión no contributiva de jubilación (8.803,20 € al año en 2026,
  RDL 3/2026), bono social eléctrico (RD 897/2017: 35 % de descuento, 50 % para el vulnerable severo, con el límite de renta del hogar en
  euros) y deducciones por nacimiento de **Andalucía** (200 €, 400 € con despoblación), **Cataluña** (150 € por progenitor, 300 € en conjunta o familia monoparental) y la **Comunitat Valenciana** (600, 750 o 900 €
  según el orden del hijo).
- **IPREM** en la capa de datos (`data/normativa/iprem.json`): 600 € al mes, fijado para 2023 y vigente por la prórroga de los Presupuestos.
- **Trámites Fácil**: certificado de antecedentes penales, empadronamiento y tarjeta sanitaria.
- **Conoce tus Derechos**: baja médica (quién paga y cuánto) y reclamaciones de consumo (15 días para responder).
- Todo leído en el BOE o en la sede oficial y anotado en `docs/PARAMETROS-VERIFICADOS.md`.

### Exactitud comprobada
- **Casos de referencia en los tests**, cada uno con su origen y fecha:
  - **Mi Hipoteca**, con el simulador del Banco de España (Portal del Cliente Bancario): cuota, intereses, capital pendiente, un
    préstamo mixto y una amortización anticipada (reduciendo plazo y cuota). La tabla redondea ahora cada mes al céntimo, como un
    recibo.
  - **Mi Luz**, con el simulador de la factura de la CNMC: siete facturas de 2026 (abril con rebaja, julio, agosto, noviembre, 12 kW,
    10 kW y poco consumo) al céntimo. Cada línea se redondea al céntimo antes de los impuestos, como hace la CNMC.
  - **Cotizaciones de Mi Nómina y RETA de Mi Autónomo**, calculados a mano desde la Orden PJC/297/2026 (no hay simulador público): base
    mínima y máxima, solidaridad y los límites de tramo del RETA. La guía de Import@ss dice 31,40 %; manda la Orden (31,50 %).
  - Scripts para rehacerlos en `scripts/casos-oficiales/` y lo consultado en `docs/fuentes/casos-oficiales/`.
- **Mi Luz pone el IVA y el impuesto eléctrico según la fecha de la factura**, con el porqué de cada tipo: 10 % de IVA y 0,5 % de
  impuesto del 22/03 al 31/05/2026 (RDL 7/2026), también para el vulnerable severo con cualquier potencia. Los meses que la ley dejaba
  pendientes del IPC de la luz (junio, agosto, septiembre, noviembre y diciembre de 2026) están resueltos con el dato del INE: en
  ninguno hubo rebaja. Una casilla deja escribir los tipos de la factura (Canarias, Ceuta, Melilla…) y, si la fecha no tiene datos,
  lo avisa. La comparación de tarifas usa una sola fecha para las dos.

### Datos siempre al día
- **Aviso de caducidad de las cifras de la ley** (`data/normativa/`): una cifra está caducada cuando acaba su vigencia o su año, y se
  avisa 45 días antes; las normas sin fecha de fin se vuelven a leer en su fuente cada 12 meses. Una sola regla, con tests, en
  `libs/calculators/src/lib/caducidad.ts`.
- **Estado de los datos** (Observatorio España): tabla nueva «Cifras de la ley» con su año o vigencia, fecha de consulta, fuente y estado.
- **Calculadoras**: Mi Nómina, Mi Autónomo, Mi Luz, Mi Hipoteca, Ayudas a mi Alcance y Hogar Preparado avisan si calculan con cifras
  caducadas («Calculado con las cifras de 2026; las de 2027 aún no están incorporadas»). Siguen calculando.
- **GitHub**: el workflow semanal «Actualizar datos» lista las cifras por revisar en su pull request y mantiene abierta la incidencia
  «Cifras de la ley por revisar» mientras quede alguna (`scripts/data/cifras-por-revisar.mts`).

## 1.0.0 · ampliaciones de las herramientas (01/12/2026)

### Herramientas
- **Mi Nómina**: retribución flexible (tarjeta comida, transporte, seguro médico, guardería y formación) en el cálculo y al comparar dos
  salarios. Cotiza igual que el sueldo y no tributa en IRPF hasta los límites de la ley; separa el neto en dinero del recibido en especie,
  dice cuánto IRPF se ahorra y avisa si la especie pasa del 30 % del salario.
- **Mi Hipoteca**: tipo fijo, variable o mixto, en el cálculo y al comparar ofertas. El Euríbor parte del último dato oficial (Eurostat) y
  hay escenarios con un punto más y uno menos; el interés nunca es negativo y no hay cláusula suelo (Ley 5/2019).
- **Mi Luz**: cuántas placas caben según el tejado y la ficha de la placa, y pestaña nueva «Batería» para mantener lo imprescindible durante
  un corte de luz.
- **Hogar Preparado**: reserva de comida junto a la de agua, y kit contrastado con el de 72 horas de Protección Civil.
- **Ayudas a mi Alcance**: ayudas según tu comunidad autónoma (de momento, la ayuda a la natalidad de la Comunidad de Madrid, 500 € al mes
  hasta los 2 años) y deducción por maternidad (100 € al mes por hijo menor de 3 años).
- **Trámites Fácil**: renovar el pasaporte, certificado digital desde el móvil con la app de la FNMT y Mi Carpeta Ciudadana.

### Datos
- Euríbor a 12 meses en `data/tipos-interes.json`, actualizado cada semana.
- Nuevos ficheros de normativa: retribución flexible, hipotecas variables, tarifa plana, deducción por maternidad y natalidad de Madrid,
  todos leídos en la fuente oficial y anotados en `docs/PARAMETROS-VERIFICADOS.md`.

## 0.5.0 · lista para compartir y para aportar (01/12/2026)

### Herramientas
- **Marco común en tres niveles** en todas: tus datos y la respuesta; «Afinar»; «Cómo lo calculamos» con método y fuentes. Sin resultados
  de ejemplo: se pide el dato y se muestra la respuesta. Primer campo visible en el móvil sin desplazarse.
- **El resultado se actualiza mientras escribes**, sin salir del campo; con un dato a medias se marca como pendiente.
- **13 herramientas por necesidades** (Mi dinero, Mi casa, Mi vida, Mi país): Mi Luz une Mi Factura y Mi Energía; Ahorrar con cabeza une
  Mi Jubilación y Aprende Finanzas. Las direcciones antiguas redirigen a las nuevas.
- **Mi Autónomo**: el tramo se elige tras la deducción por gastos genéricos del 7 % (3 % para societarios) de la LGSS, y se nombra como en
  la Orden de cotización (tabla reducida y general); tarifa por hora corregida en los cambios de tramo.
- **Mi Luz**: impuesto eléctrico al tipo general por defecto, con sus rebajas de 2026 explicadas; el resultado dice qué impuestos incluye.
- **Mi Nómina**: retención contrastada con el simulador de la AEAT. **Mi Hipoteca**: adelantos una vez, cada mes o cada año.
- **Observatorio España** en dos niveles («De un vistazo» y «A fondo»); su buscador responde con análisis y enlaza al Observatorio Municipal.
- Comparar salarios, hipotecas y tarifas con el mismo marco; Conoce tus Derechos plegado por temas.

### Al compartir
- Vista previa propia para cada herramienta (Open Graph, imagen de 1200 × 630) y títulos «Nombre — pregunta».
- Icono propio para Ciudadano Abierto y para cada herramienta, en la cabecera, la app instalable y la vista previa.
- Versión visible en el pie de cada página.

### Para aportar
- **Capa de datos única** (`data/`): series, cifras de la ley por tema y con su vigencia (`data/normativa/`), fichas de contenido
  (`data/contenido/`) y cifras editoriales. Las apps no llevan cifras escritas ni leen `data/` directamente (lo comprueba el lint), y un
  test valida todos los ficheros.
- README con la misma estructura en cada app y librería; `CONTRIBUTING.md` con mapa, decisiones del proyecto y recetas;
  `docs/` solo con lo vigente.
- `npm run nueva-herramienta`: esqueleto completo de una herramienta en un paso.
- Plantillas de GitHub para avisar de un error en un dato, proponer una herramienta y abrir una pull request.
- Node fijado en `.nvmrc`; servidor MCP probado con un cliente real y con instrucciones para conectarlo.

## 0.1.0 · primera versión pública (preparada el 30/11/2026)

### Herramientas
- Portal y 15 herramientas en Angular: 12 disponibles, Conoce tus Derechos con 7 respuestas verificadas en el BOE,
  y Ayudas a mi Alcance y Trámites Fácil marcadas «Próximamente» hasta tener contenido verificado.
- Calculadoras: retención de IRPF (algoritmo AEAT 2026), nómina, préstamos, ahorro, inflación, agua, presupuesto, energía,
  factura y autónomo. Cotizaciones 2026, SMI y tramos del RETA leídos en el BOE (Orden PJC/297/2026 y Real Decreto 126/2026).
- Resultado principal arriba, método y fuentes en cada calculadora; ejemplos para empezar en Economía Familiar y Observatorio Municipal.

### Observatorio España
- Migrado completo de la V10 (12 rutas, buscador con sus 27 consultas, cuaderno `oe-records`) y reorganizado en 8 pilares.
- 30 análisis interpretativos: pregunta, cifra destacada, gráfica, interpretación, contraste entre fuentes, matices, datos de origen,
  método y limitaciones. Estado de las 65 gráficas del catálogo en `docs/OBSERVATORIO-ANALISIS.md`.
- 65 series de Eurostat, series de la EPA (INE) y pensiones de la Seguridad Social, con scripts de actualización probados.
- Contraste independiente: verificaciones de Newtral y EFE Verifica, evaluaciones de la AIReF, precios de oferta de Fotocasa frente a
  los del INE y principales problemas de España según el barómetro del CIS (con su evolución desde mayo de 2026).
- Cada pestaña empieza por lo más relevante de sus datos (motor de hallazgos con puntuación de relevancia); la pestaña de territorio
  se retira en favor del Observatorio Municipal.
- Página «Estado de los datos» con la frescura de cada serie.

### Plataforma
- Sitio conjunto para GitHub Pages con PWA por app (funciona sin conexión).
- Workflows de comprobación, publicación y actualización semanal de datos por pull request, con interruptores.
- Librería `@ca/observatorio` y servidor MCP (`apps/mcp`) con 11 herramientas de solo lectura.
- Licencia: código AGPL-3.0-or-later y contenidos CC BY 4.0.
