# Evaluación de las herramientas (V0.1)

Revisión honesta de cada herramienta: qué hace, qué datos usa, qué muestra y cómo de fácil, útil y entendible es.
Medido en móvil (390 × 844 px) sobre el sitio compilado (`npm run build:pages`). «Pantallas» es el alto total de la página
dividido por el alto de la pantalla; «primera cifra» es a qué altura aparece el primer resultado (la pantalla mide 844 px).

Escala: ●●● bien · ●●○ mejorable · ●○○ flojo.

> **Actualización del 30/11/2026 (versión 0.1.0).** Resuelto desde esta evaluación: cifra principal arriba en Mi Jubilación, Economía
> Familiar y Mi Energía; método y fuentes en Mi Hipoteca, Mi Energía, Mi Jubilación y Aprende Finanzas; mes de ejemplo en Economía
> Familiar y municipios más poblados como atajos en Observatorio Municipal; cotizaciones 2026 y tramos del RETA leídos en el BOE;
> Ayudas y Trámites marcadas «Próximamente». Siguen pendientes la tarifa plana de autónomos, el recorrido didáctico de Aprende
> Finanzas, la lista estatal de Hogar Preparado y el contenido de Derechos, Ayudas y Trámites (`docs/ROADMAP.md`).

## Resumen

| Herramienta | Campos visibles | Primera cifra | Pantallas | Fácil | Útil | Entendible | Lo más urgente |
|-------------|-----------------|---------------|-----------|-------|------|------------|----------------|
| Portal | 1 (buscador) | — | 4,1 | ●●● | ●●○ | ●●● | Página larga para lo que es |
| Mi Nómina | 3 | 572 px | 3,5 | ●●● | ●●● | ●●○ | Cotizaciones pendientes de recomprobar en el BOE |
| Mi Hipoteca | 4 | 552 px | 4,0 | ●●● | ●●● | ●●○ | No muestra la fórmula ni la fuente |
| Mi Poder Adquisitivo | 4 | 339 px | 2,0 | ●●● | ●●● | ●●● | — (la mejor resuelta) |
| Mi Jubilación | 4 | sin cifra destacada | 2,3 | ●●○ | ●●○ | ●○○ | No hay una cifra principal; solo tabla y gráfica |
| Economía Familiar | 9 | 1064 px | 2,8 | ●○○ | ●●○ | ●●○ | Empieza vacía; el balance queda fuera de la primera pantalla |
| Mi Autónomo | 3 | 576 px | 2,9 | ●●● | ●●● | ●●○ | Tramos del RETA pendientes de recomprobar; sin tarifa plana |
| Aprende Finanzas | 5 | 605 px | 2,8 | ●●○ | ●●○ | ●●○ | Tres lecciones sueltas sin hilo; poco contenido |
| Hogar Preparado | 15 (11 del kit) | 860 px | 2,9 | ●●○ | ●●● | ●●● | Lista autonómica (Catalunya) a falta de una estatal |
| Mi Energía | 8 | 444 px | 3,3 | ●●○ | ●●○ | ●○○ | Todo depende de supuestos que no sabe quien la usa |
| Mi Factura | 5 | 576 px | 2,3 | ●●○ | ●●● | ●●○ | Hay que copiar 5 importes de la factura a mano |
| Observatorio Municipal | 1 | tras buscar | 1,0 | ●●● | ●●● | ●●● | Pantalla vacía hasta buscar |
| Observatorio España | 2 | 561 px | 3,5 | ●●○ | ●●● | ●●○ | Mucho contenido; los 8 pilares ayudan pero sigue siendo denso |
| Conoce tus Derechos | 1 | — | 2,2 | ●●● | ●○○ | ●●● | Solo 7 respuestas |
| Ayudas a mi Alcance | 0 | — | 2,3 | — | ●○○ | ●●○ | Página base: sin ayudas verificadas |
| Trámites Fácil | 0 | — | 2,2 | — | ●○○ | ●●○ | Página base: sin trámites verificados |

Puntos comunes a todas: sin errores en consola, funcionan sin conexión, cada cifra dice si es dato oficial, cálculo o simulación,
y llevan un aviso de límites. El punto débil general es que **la primera cifra suele quedar a media pantalla o más abajo** en móvil,
porque antes van el título, la explicación y el formulario.

## Una por una

### Portal
- **Qué hace**: presenta el proyecto y lleva a la herramienta adecuada.
- **Datos**: catálogo y buscador propios (`@ca/search`), sin servidor.
- **Qué muestra**: buscador por necesidad («cuánto voy a cobrar»), las 15 herramientas por categoría con su estado, principios y privacidad, y un botón para borrar los datos locales.
- **Valoración**: fácil y claro. Ocupa 4 pantallas para una página de entrada.
- **Mejora**: subir el buscador y las categorías y llevar «Acerca de» a una página aparte.

### Mi Nómina
- **Qué hace**: convierte el bruto anual en neto mensual.
- **Datos**: algoritmo de retenciones de la AEAT 2026 y cotizaciones de 2026 (Orden PJC/297/2026), pendientes de recomprobar en el BOE.
- **Qué muestra**: neto de la paga ordinaria y de la extra, neto anual, tipo de retención, desglose (gráfica) y comparación de dos salarios.
- **Valoración**: muy útil y fácil, con 3 campos y el resto en «Más opciones». Hay que dejar claro, más arriba, que la retención no es el impuesto final.
- **Mejora**: mostrar el neto mensual junto al campo del bruto (en móvil está a 572 px).

### Mi Hipoteca
- **Qué hace**: calcula la cuota y el coste de un préstamo.
- **Datos**: fórmula del préstamo de cuota constante (sistema francés); no usa datos externos.
- **Qué muestra**: cuota, intereses y total pagado, cuadro de amortización anual y mensual, amortización anticipada y comparación de dos ofertas.
- **Valoración**: útil y completa. Es la más larga (4 pantallas). No tiene bloque de fuentes ni de método.
- **Mejora**: añadir «Cómo se calcula» y la fórmula; plegar el cuadro mensual; avisar de que faltan comisiones, seguros y gastos.

### Mi Poder Adquisitivo
- **Qué hace**: dice cuánto vale hoy un importe del pasado y si un salario ha ganado o perdido frente a la inflación.
- **Datos**: inflación armonizada media anual de Eurostat. Si falta un año, no se rellena.
- **Qué muestra**: inflación acumulada, importe equivalente, variación real y subida que haría falta.
- **Valoración**: la mejor resuelta: corta (2 pantallas), con la cifra arriba (339 px) y una pregunta clara.
- **Mejora**: una gráfica sencilla de los precios entre los dos años.

### Mi Jubilación
- **Qué hace**: simula cuánto se acumula ahorrando cada mes hasta jubilarse.
- **Datos**: interés compuesto mensual con las rentabilidades que escribe quien la usa. No calcula la pensión pública.
- **Qué muestra**: tres escenarios y su evolución, en euros de entonces y de hoy, como tabla y gráfica.
- **Valoración**: no tiene una cifra principal («Tendrás unos X € de hoy»). Quien no sepa qué rentabilidad poner no tiene ayuda.
- **Mejora**: cifra principal en euros de hoy, valores por defecto explicados y un enlace al Observatorio (pensiones) para el contexto de la pensión pública.

### Economía Familiar
- **Qué hace**: registra ingresos y gastos y calcula cuánto se ahorra.
- **Datos**: lo que apunta la persona, guardado solo en su navegador, con exportación e importación.
- **Qué muestra**: balance y tasa de ahorro del mes, gastos por categoría y objetivo de ahorro.
- **Valoración**: la más difícil al empezar. Abre vacía, pide 9 campos y el balance queda a 1064 px. Sin movimientos no hay gráfica.
- **Mejora**: un ejemplo opcional («Probar con datos de ejemplo»), el balance arriba y un modo rápido con 3 cifras (ingresos, gastos fijos y variables) antes del registro detallado.

### Mi Autónomo
- **Qué hace**: dice cuánto queda de verdad de lo que se factura.
- **Datos**: tramos del RETA 2026 (pendientes de recomprobar), IVA y retención profesional (AEAT).
- **Qué muestra**: cuota de autónomos, IVA que no es tuyo, reserva para IRPF, neto mensual, tarifa por hora y salario equivalente.
- **Valoración**: útil y clara, con 3 campos visibles. No incluye la tarifa plana ni las bonificaciones, que es lo primero que busca quien empieza.
- **Mejora**: verificar y añadir la tarifa plana; decir más arriba que la reserva del IRPF es aproximada.

### Aprende Finanzas
- **Qué hace**: explica tres ideas: interés compuesto, fondo de emergencia y coste de endeudarse.
- **Datos**: cálculos propios, sin productos ni recomendaciones.
- **Qué muestra**: comparación de dos rentabilidades con gráfica, el fondo de emergencia que necesitas y el coste y el ratio de un préstamo.
- **Valoración**: cada lección está bien, pero son tres calculadoras sueltas; falta el «aprende».
- **Mejora**: un recorrido corto (idea, ejemplo y prueba con tus datos) y enlaces a la herramienta completa (Hipoteca, Jubilación).

### Hogar Preparado
- **Qué hace**: ayuda a preparar la casa para un apagón o una emergencia.
- **Datos**: lista del kit de Protecció Civil de Catalunya y el objetivo de 72 horas de la UE. No se encontró una lista estatal.
- **Qué muestra**: agua necesaria por personas y días, lista del kit con progreso, recordatorio de revisión y plan familiar imprimible.
- **Valoración**: muy práctica y clara. Las 11 casillas alargan la página, pero es lo que se espera de una lista.
- **Mejora**: buscar una fuente estatal y poner el progreso del kit arriba («7 de 11 listos»).

### Mi Energía
- **Qué hace**: estima el gasto de luz y si compensan las placas solares.
- **Datos**: solo los supuestos que introduce quien la usa (consumo, precio, producción, coste de la instalación).
- **Qué muestra**: coste mensual y anual, ahorro con autoconsumo y años de amortización (7 cifras).
- **Valoración**: muestra mucho, pero quien no conoce su producción solar ni su precio por kWh no sabe qué poner. Es la menos entendible y no tiene fuentes.
- **Mejora**: enlazar con Mi Factura para tomar el consumo y el precio, explicar cada supuesto y destacar una sola respuesta («Se amortiza en unos X años»).

### Mi Factura
- **Qué hace**: explica cada línea de la factura de la luz y compara dos tarifas.
- **Datos**: los importes de la propia factura e IVA eléctrico 2026 (AEAT). El tipo del impuesto eléctrico lo escribe quien la usa porque no está verificado.
- **Qué muestra**: desglose (energía, potencia, impuesto, otros, IVA), precio medio por kWh y ahorro entre tarifas.
- **Valoración**: útil, corta y clara una vez rellenada. Copiar importes a mano cuesta.
- **Mejora**: una imagen de una factura tipo que señale dónde está cada importe.

### Observatorio Municipal
- **Qué hace**: ficha de cualquier municipio.
- **Datos**: INE (censo y Atlas de renta), SEPE (paro registrado) y Hacienda (deuda viva de los ayuntamientos).
- **Qué muestra**: población, paro registrado, renta neta media y deuda, con un enlace para compartir.
- **Valoración**: muy fácil (un buscador) y útil. Antes de buscar, la pantalla está vacía.
- **Mejora**: sugerir municipios o «el más buscado», y comparar con la media de la provincia y de España.

### Observatorio España
- **Qué hace**: explica la situación del país con datos oficiales en 8 pilares.
- **Datos**: Eurostat, INE, Banco de España, MIVAU, Hacienda, SEPE, BOE y otras fuentes citadas en cada ficha. Dos fuentes secundarias están señaladas.
- **Qué muestra**:
  - Una cifra por pilar en la portada.
  - En cada pilar: gráficas interpretadas, contraste entre fuentes, matices y los indicadores de origen.
  - Dinero público, promesas, programas, debate, territorios, buscador y cuaderno.
- **Valoración**: la más completa y la más útil. Es densa: hay muchas secciones y algunas (debate, programas, auditoría) son para quien ya sabe lo que busca.
- **Mejora**: revisar con usuarios reales si los 8 pilares se entienden; completar los análisis pendientes (hogares y viviendas, pensiones frente a salarios) cuando haya datos.

### Conoce tus Derechos
- **Qué hace**: responde qué dice la ley sobre permisos, nacimiento y despido.
- **Datos**: Estatuto de los Trabajadores (BOE), artículos 37.3, 48.4, 53 y 56, leídos en la fuente.
- **Qué muestra**: 7 respuestas con el artículo exacto y un buscador.
- **Valoración**: clara y fiable, pero con poco contenido para lo que promete el nombre.
- **Mejora**: ampliar con artículos verificados (vacaciones, consumo, alquiler) antes de abrir.

### Ayudas a mi Alcance y Trámites Fácil
- **Qué hacen**: por ahora, nada que se pueda usar. Explican qué harán.
- **Datos**: ninguno publicado. No se muestran requisitos, cuantías ni pasos sin verificarlos en la sede oficial.
- **Valoración**: honestas, pero no aportan. Su presencia en el catálogo puede decepcionar.
- **Mejora**: marcarlas como «Próximamente» en el portal, o empezar con 3 o 4 casos verificados (por ejemplo, el Ingreso Mínimo Vital y la renovación del DNI) en lugar de una página vacía.

## Prioridades propuestas
1. **Cifra principal arriba** en Mi Jubilación, Economía Familiar y Mi Energía. Es el mayor salto en claridad y cuesta poco.
2. **Fuentes y método** en Mi Hipoteca, Mi Energía, Mi Jubilación y Aprende Finanzas (hoy no tienen bloque de fuentes).
3. **Ejemplo inicial** en Economía Familiar y Observatorio Municipal para que no abran vacías.
4. **Verificación** de las cotizaciones 2026 y los tramos del RETA en el BOE, que sostienen Mi Nómina y Mi Autónomo.
5. **Contenido** de Derechos, Ayudas y Trámites, o marcarlas «Próximamente» hasta tenerlo.
