# Revisión de la versión 0.1 (30/11/2026)

Dos partes: qué cubre cada herramienta (comprobado en el navegador) y una revisión crítica del Observatorio España con una
propuesta para pasar de «muchas gráficas» a «respuestas interpretadas y contrastadas».

## 1. Qué entra en la 0.1, herramienta por herramienta

Comprobación del 30/11/2026: en cada calculadora se cambió un dato y el resultado se recalculó; en las demás se usó la búsqueda o el
formulario principal. Sin errores en ninguna. Todas funcionan sin conexión, no guardan nada fuera del navegador y cada cifra indica si es
dato oficial, cálculo propio o simulación.

| Herramienta | Qué puede hacer el ciudadano | Con qué datos | Alcance en la 0.1 |
|---|---|---|---|
| **Portal** | Encontrar la herramienta escribiendo su problema («me suben el alquiler»), ver el catálogo y borrar sus datos | Catálogo propio | Completo |
| **Mi Nómina** | Pasar del bruto al neto mensual (ordinaria y extra), ver retención y cotizaciones, comparar dos salarios | Algoritmo de retenciones AEAT 2026 y cotizaciones 2026 leídas en el BOE | Mínimo útil: sin horas extra, especie ni regularizaciones |
| **Mi Hipoteca** | Cuota, intereses, total pagado, cuadro de amortización, amortizar antes (reducir cuota o plazo), comparar dos ofertas | Fórmula del préstamo francés | Solo tipo fijo; sin comisiones, seguros ni variable |
| **Mi Poder Adquisitivo** | Saber cuánto vale hoy un importe del pasado y si su sueldo ha ganado o perdido frente a la inflación | IPCA de Eurostat | Completo para la media de la cesta |
| **Mi Jubilación** | Simular cuánto acumula ahorrando cada mes, en tres escenarios y en euros de hoy | Interés compuesto con sus supuestos | No calcula la pensión pública |
| **Economía Familiar** | Apuntar ingresos y gastos, ver el balance y la tasa de ahorro del mes, gastos por categoría, un objetivo de ahorro, copias de seguridad | Lo que apunta | Sin varios meses comparados ni presupuesto por categoría |
| **Mi Autónomo** | Ver cuánto le queda de lo que factura: cuota RETA, IVA, reserva de IRPF, neto, tarifa por hora | RETA 2026 (BOE), IVA y retención profesional (AEAT) | Sin tarifa plana ni bonificaciones |
| **Aprende Finanzas** | Entender interés compuesto, fondo de emergencia y coste de endeudarse con sus números | Cálculos propios | Tres lecciones sueltas |
| **Hogar Preparado** | Calcular el agua de reserva, marcar el kit de emergencia, recordar la revisión, imprimir un plan familiar | Protecció Civil (Catalunya) y objetivo UE de 72 h | Fuente autonómica a falta de una estatal |
| **Mi Energía** | Coste de su consumo eléctrico y si le compensan las placas solares (ahorro y años de recuperación) | Sus supuestos | Sin precios por horas ni degradación de paneles |
| **Mi Factura** | Entender cada línea de la factura de la luz y comparar dos tarifas | Su factura e IVA 2026 | Hay que copiar los importes a mano |
| **Observatorio Municipal** | Ficha de cualquier municipio: población, paro registrado, renta media y deuda del ayuntamiento, con enlace para compartir | INE, SEPE y Hacienda | Sin comparación con la provincia o España |
| **Conoce tus Derechos** | 7 respuestas sobre permisos, nacimiento y despido con el artículo exacto | Estatuto de los Trabajadores (BOE) | Parcial. **El portal promete «alquiler y compras» y no lo tiene: corregir** |
| **Ayudas a mi Alcance** | Ver qué ayudas se están verificando y cómo funcionará | — | «Próximamente» |
| **Trámites Fácil** | Ver qué trámites se preparan | — | «Próximamente» |
| **Observatorio España** | Ver la sección 2 | Eurostat, INE, Banco de España, MIVAU, Hacienda, Seguridad Social, BOE y fuentes de contraste | 8 pilares, 30 análisis |
| **Servidor MCP** | Que un asistente (p. ej. Claude) consulte indicadores, análisis y calculadoras con sus fuentes | Los mismos datos | 11 herramientas de solo lectura |

## 2. Observatorio España: qué tenemos y qué falla

### Lo que hay
- 8 pilares (Tu bolsillo, Trabajo, Vivienda, Pensiones, Servicios públicos, Dinero público, Gobierno y elecciones, Tu territorio).
- 30 análisis. Cada uno: pregunta, cifra destacada, una o varias gráficas, una frase generada con los datos, contraste, matices,
  datos de origen, método y limitaciones.
- 67 fuentes citadas en los contrastes, de tipos distintos: INE (11), BOE (5), RTVE (4), Banco de España (3), Funcas (3),
  Idealista (2), Fedea (2), OCDE (2), Comisión Europea (2), AIReF, Registradores, OCU, Civio, Maldita, EFE Verifica, Foessa, CIS,
  Transparencia Internacional España, Ember, SIPRI y otras.

### El problema (tu diagnóstico es correcto)
Medido en móvil en la pestaña **Vivienda**:
- **6,4 pantallas**, **5 gráficas** y **5 tablas** antes de llegar al detalle.
- La pregunta del pilar, **«¿Puedo comprar o alquilar una vivienda?», no se responde en ningún sitio**. Hay cinco subpreguntas, cada
  una con su gráfica, y el ciudadano tiene que unirlas él mismo.
- Cada análisis interpreta **su** dato («el precio subió +60,3 % y la renta +45,9 %»), pero nadie interpreta **el conjunto**: qué
  significa todo junto, en qué dirección va y a quién afecta.
- El contraste entre fuentes existe, pero está **escondido** en «Detalle y origen de los datos» y casi siempre compara España con la UE
  (la misma fuente, Eurostat). Las fuentes independientes y privadas (Idealista, Funcas, Fedea, Registradores…) aparecen en fichas de
  texto, no dentro del razonamiento principal.
- La portada muestra una cifra por pilar, pero una cifra sin veredicto no dice si España va mejor o peor.

En resumen: **el Observatorio recaba bien, pero presenta datos en vez de respuestas.**

## 3. Propuesta: de gráficas a diagnósticos

Cada pilar responde a su pregunta con un **diagnóstico**, y las gráficas pasan a ser el detalle.

### Estructura de un diagnóstico (de arriba abajo)
1. **Respuesta en una frase**, con su estado: *empeora · mejora · estable · mixto*, y la comparación con Europa.
2. **Por qué lo decimos**: 4–7 señales de distintas fuentes, cada una con su flecha (↑ empeora / ↓ mejora) y una línea de texto.
   Se dice cuántas apuntan en la misma dirección y cuáles no (**las que contradicen se muestran, no se esconden**).
3. **Qué está pasando**: los mecanismos que relacionan las señales (p. ej. oferta frente a demanda), con lenguaje prudente:
   «coincide con», «se relaciona con»; nunca «lo causa» si no está demostrado.
4. **Cómo te afecta**, según el perfil: inquilino que se muda, inquilino que se queda, quien quiere comprar, joven. Enlace a la
   herramienta que lo calcula para su caso (Mi Hipoteca, Mi Poder Adquisitivo…).
5. **Contraste de fuentes**: el mismo hecho medido por fuentes de tipos distintos, y si coinciden o no.
   **Grado de confianza**: alto si fuentes independientes coinciden; medio si solo hay fuentes oficiales; bajo si discrepan.
6. **Una gráfica clave** (la que mejor resume la respuesta) y, plegados, los análisis completos y los datos de origen de hoy.

### Reglas para que la interpretación sea veraz y neutral
- El panel de señales de cada diagnóstico y la regla para el estado se fijan **antes** de mirar el resultado y se publican
  (p. ej. «empeora» si al menos dos tercios de las señales empeoran en cinco años). Así la conclusión es reproducible, no una opinión.
- Cada señal cita su fuente, su fecha y su tipo: **oficial**, **institución independiente** (Banco de España, AIReF), **académica o
  think tank** (Fedea, Funcas), **privada** (portales inmobiliarios, notarios, registradores), **internacional** (Eurostat, OCDE).
- Ninguna conclusión se apoya en una sola fuente si existe otra.
- No se atribuyen los cambios a un gobierno; se señalan hechos fechados.

### Ejemplo con los datos que ya tenemos: Vivienda

> **Comprar o alquilar es hoy más difícil que hace diez años y más que en la media europea.**
> Estado: **empeora** · 6 de 7 señales en la misma dirección · Confianza: **alta** (oficiales, Banco de España y Eurostat coinciden).

| Señal | Dato | Dirección | Fuente (tipo) |
|---|---|---|---|
| Precio frente a ingresos | Precio +60,3 %, renta del hogar +45,9 % (2015–2024) | ↑ empeora | Eurostat e INE (oficial) |
| Años de renta para comprar | 8,4 años (2026 T2), frente a 7,7 un año antes | ↑ empeora | Banco de España (independiente) |
| Esfuerzo del primer año de hipoteca | 38 % de la renta (2026 T2), frente a 34,3 % | ↑ empeora | Banco de España (independiente) |
| Alquiler de quien se muda | Contratos nuevos +8,8 % en 2024; contratos vigentes +2,8 % | ↑ empeora | INE IPVA (oficial) |
| Oferta frente a demanda | 1,8 hogares nuevos por vivienda terminada (2021–2025) | ↑ empeora | Eurostat y MIVAU (oficial) |
| Emancipación | 30,2 años (UE: 26,3) | ↑ empeora | Eurostat (oficial) |
| Inquilinos con sobrecarga | 26,8 % (UE: 18,5 %), **menos** que en 2007 (35,9 %) | ↓ mejora a largo plazo, pero muy por encima de la UE | Eurostat (oficial) |

*Qué está pasando*: se forman casi dos hogares por cada vivienda que se termina, y la renta sube menos que el precio; los tipos de
interés (2,9 %) encarecen la cuota. *Cómo te afecta*: si ya alquilas y no te mudas, tu renta sube poco; si te mudas, mucho más; si
quieres comprar, necesitas más años de ingresos que antes (calcúlalo en Mi Hipoteca).

Lo que **falta** para que el contraste sea completo: un índice privado de precios (portales inmobiliarios), compraventas de notarios
o registradores, y la percepción ciudadana (barómetro del CIS), para poner al lado lo que miden los datos y lo que vive la gente.

### Diagnósticos propuestos para los 8 pilares (con datos ya disponibles)
| Pilar | Pregunta | Señales disponibles | Fuentes de contraste que añadir |
|---|---|---|---|
| Tu bolsillo | ¿Llego mejor o peor a fin de mes? | Salario mediano real, alimentos, energía, ahorro de los hogares, atrasos, pobreza | Funcas (previsiones), OCU (cesta), encuesta de presupuestos familiares |
| Trabajo | ¿Hay más y mejor empleo? | Ocupados, horas, paro EPA y juvenil, temporalidad, parcialidad no deseada, fijos discontinuos | Paro registrado (SEPE), afiliación (Seguridad Social), Fedea, Randstad/Adecco |
| Vivienda | ¿Es más fácil o más difícil acceder a una vivienda? | El ejemplo anterior | Idealista o Fotocasa, Notariado, Registradores, CIS |
| Pensiones | ¿Están aseguradas las pensiones? | Cotizaciones frente a gasto, pensión frente a salario, gasto en vejez, natalidad | AIReF, Fedea, Comisión Europea (Ageing Report), Banco de España |
| Servicios públicos | ¿Funcionan igual de bien la sanidad y la educación? | Gasto real por habitante, camas, espera médica, abandono escolar, población | Barómetro sanitario, listas de espera del Ministerio, PISA (OCDE) |
| Dinero público | ¿Se usa bien el dinero público? | Gasto real por habitante, ejecución, deuda e intereses, recaudación | AIReF, Tribunal de Cuentas, Fedea, Civio |
| Gobierno | ¿Se cumple lo prometido y cómo están las instituciones? | Compromisos, percepción de la corrupción | Transparencia Internacional, Civio, Maldita y EFE Verifica |
| Territorio | ¿Cómo está mi municipio frente a la media? | Población, renta, paro y deuda | Comparación con la provincia, la comunidad y España |

### Plan propuesto
1. **Vivienda como prototipo**: diagnóstico completo con el modelo de arriba, en el motor `@ca/analysis` (panel de señales, regla de
   estado, confianza y perfiles), para revisarlo juntos antes de extenderlo.
2. **Portada del Observatorio** como «Estado de España»: los 8 veredictos con su estado, tendencia y confianza en una sola pantalla.
3. **Los otros 7 pilares** con el mismo modelo.
4. **Fuentes no oficiales**: añadir al entorno de datos los dominios de las fuentes de contraste que se acuerden y scripts para
   descargarlas cuando publiquen datos abiertos. Cuando una fuente no tenga datos abiertos, se cita su informe con fecha.
5. Los 30 análisis actuales no se pierden: pasan a ser el detalle de cada diagnóstico.
