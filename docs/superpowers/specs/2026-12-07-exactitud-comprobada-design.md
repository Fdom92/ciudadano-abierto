# Bloque 5 de la 1.5: exactitud comprobada

Último bloque de la 1.5 (lo previsto para la 1.2 en `docs/ROADMAP.md`). Tras él, la 1.5 se cierra.

## Por qué

Las calculadoras se usan para decidir: cuánto cobro, cuánto pago de cuota, si mi factura está bien. Hoy solo la retención de IRPF
(simulador de la AEAT) y el IMV (tabla oficial) se contrastan con una fuente oficial; el resto se prueba con cuentas propias, que solo
demuestran que el código hace lo que creemos que dice la norma. Este bloque da a cada calculadora una referencia externa y, en Mi Luz,
quita al usuario la tarea de saber qué IVA e impuesto eléctrico tocaban en la fecha de su factura.

## Objetivos

1. **Casos de referencia en los tests de Mi Hipoteca, Mi Luz, las cotizaciones de Mi Nómina y el RETA de Mi Autónomo**, cada uno con
   su origen declarado en el nombre del test:
   - **«oficial»**: el resultado de un simulador público, con su dirección y fecha de consulta;
   - **«calculado a mano desde la norma»**: cuando no hay simulador público, con los artículos usados.
2. **Mi Luz calcula el IVA y el impuesto eléctrico según la fecha de la factura**, con los datos de `data/normativa/`, y deja escribir
   los tipos a mano cuando no apliquen (Canarias, Ceuta, Melilla) o la fecha quede fuera de los datos.

## No objetivos

- Calcular el precio del PVPC (lo hace la CNMC; Mi Luz sigue pidiendo los precios del contrato).
- Varios periodos horarios en la interfaz de Mi Luz (está en su `ROADMAP.md`, aparte).
- IGIC de Canarias o IPSI de Ceuta y Melilla como datos.
- Cifras de 2027 (incluido el art. 85 nuevo del Reglamento del IRPF): mantenimiento de enero, aparte.
- Más casos de retención de IRPF: ya está contrastada con la AEAT.

## Lo que no puede pasar

- Que un test «oficial» lleve cifras que no salieron del simulador, o que un caso calculado a mano se presente como oficial.
- Que un test copie la fórmula del código para obtener su resultado esperado: el valor esperado sale del simulador o de la cuenta a mano.
- Que Mi Luz aplique una rebaja condicionada sin haber comprobado la condición con el dato oficial, o invente un tipo para una fecha
  sin datos.

## Enfoque elegido (y alternativas)

| Enfoque | Ventaja | Inconveniente |
|---|---|---|
| **1. Simuladores oficiales automatizados desde la sesión** (elegido) | Casos oficiales, reproducibles cada año | Requiere red a esas webs (aprobada el 07/12/2026) y que el simulador se deje automatizar |
| 2. La persona usuaria pasa los casos por los simuladores | Igual de fiable | Le cuesta tiempo cada año |
| **3. Cálculo a mano desde la norma** (elegido donde no hay simulador) | No depende de nadie | Solo comprueba que el código cumple la norma tal como la leemos |

Elegido: 1, y 3 donde no se pueda, marcado como tal.

## Fuentes de referencia comprobadas (07/12/2026)

| Calculadora | Referencia | Cómo se usa |
|---|---|---|
| Mi Hipoteca (`prestamo.ts`) | Banco de España, «Cuota a pagar en un préstamo» (`app.bde.es/asb_spa/#/es/cuota/form`) y «… si hay amortización parcial anticipada». Responde con JSON (`getCuotaSimulation.action`): cuota, intereses totales y cuadro mes a mes; admite un tipo posterior desde un año o mes (hipoteca mixta) | **Oficial**. 150.000 € al 3 % a 30 años: cuota 632,41 €, intereses 77.665,33 € (coincide con el test actual) |
| Mi Luz (`energia.ts`) | CNMC, simulador de la factura PVPC (`comparador.cnmc.gob.es/facturaluz`): con contador tradicional pide fechas de inicio y fin, código postal, kWh por periodo, potencias y bono social, y devuelve la factura desglosada | **Oficial**. Los importes de energía, potencia y alquiler del contador de la CNMC se dan a `calcularFactura`, que debe reproducir su impuesto eléctrico, IVA y total al céntimo |
| Cotizaciones de Mi Nómina (`nomina.ts`) | No hay simulador público (el de la AEAT pide las cotizaciones como dato) | **A mano** con la Orden PJC/297/2026 |
| RETA de Mi Autónomo (`autonomo.ts`) | El simulador de Import@ss ya no está (la dirección da error) y la consulta de cuotas exige identificarse | **A mano** con la Orden PJC/297/2026 (art. 18) y la LGSS (art. 308) |

## Diseño

### Casos de referencia

- **Dónde**: cada caso, en el `spec` de su calculadora, en un `describe` propio («contrastado con el simulador del Banco de España», «…de la
  CNMC», «calculado a mano desde la Orden PJC/297/2026»). El valor esperado va escrito en el test.
- **Registro de la consulta**: cada simulador consultado deja en `docs/fuentes/casos-oficiales/` un fichero por caso con la dirección,
  la fecha, los datos introducidos y el resultado (JSON o texto copiado), como ya se hace con el algoritmo de la AEAT.
- **Repetible**: los scripts que consultan los simuladores (Playwright) van en `scripts/casos-oficiales/`, para rehacer los casos cuando
  cambien las cifras. No se ejecutan en los tests ni en CI.
- **Casos mínimos** (el detalle lo fija el plan):
  - Hipoteca: dos fijas (plazos e intereses distintos), una mixta (tipo posterior desde el año 5), una amortización anticipada que
    reduce cuota y otra que reduce plazo. Se comparan cuota, intereses totales y capital pendiente en meses concretos.
  - Luz: una factura con IVA del 10 % e impuesto al 0,5 % (abril de 2026), una con tipos generales (julio de 2026), una con consumo tan
    bajo que salte el mínimo de 1 €/MWh, y las de los meses con rebaja condicionada, una vez resuelta la condición (abajo).
  - Cotizaciones: base mínima, base máxima, contrato temporal y los tres tramos de solidaridad, en sus límites.
  - RETA: los límites de tramo (670; 900; 1.166,70; 6.000 € de rendimiento neto), el 7 % y el 3 % de gastos genéricos, y la cuota.
  - Los tests que ya existen y son cálculos a mano se renombran para declararlo; no se duplican.
- **Discrepancia a resolver**: la guía de Import@ss dice que la cuota es el **31,40 %** de la base, pero sus propios tipos (28,30 + 1,30
  + 0,90 + 0,10 + 0,90) suman **31,50 %**, que es lo que usa la calculadora. Se vuelve a leer la Orden PJC/297/2026 y manda la Orden; la
  discrepancia queda anotada en `docs/PARAMETROS-VERIFICADOS.md`.

### Mi Luz: impuestos según la fecha

- **Qué fecha manda**: el impuesto eléctrico se devenga cuando es exigible el precio de cada periodo de facturación (Ley 38/1992,
  art. 95.a); el IVA de los suministros, igual (Ley 37/1992, art. 75.Uno.7.º, a leer en la implementación). El RDL 7/2026 no prorratea
  facturas que crucen dos periodos. Por tanto se pide **la fecha de la factura** y se aplican los tipos de esa fecha.
- **Regla en la librería**: una función de `@ca/calculators` sustituye a `ivaElectricidad2026` y, a partir de la fecha, la potencia
  contratada y si hay bono social de vulnerable severo, devuelve el IVA y el impuesto eléctrico con la norma que los fija, o `null`
  si la fecha queda fuera de los datos o depende de una condición sin resolver.
- **Datos que faltan, a leer en la fuente**:
  - RDL 7/2026, art. 42.a: el IVA del 10 % se aplica también a quienes tienen bono social como vulnerables severos, sea cual sea la
    potencia. Hoy `iva.json` solo recoge el límite de 10 kW.
  - Comprobar si los RDL 18/2026 y 25/2026 rebajan también el IVA de la electricidad, no solo el impuesto eléctrico.
  - **Meses condicionados** (agosto, noviembre y diciembre de 2026): la rebaja depende de que la variación anual del IPC de la
    electricidad de un mes anterior supere el 15 %, según lo que publique el INE. Se lee ese dato en el INE y se anota la condición
    como cumplida o no en el fichero de normativa, con su fuente. Si un dato no se puede leer, ese mes queda sin resolver y Mi Luz
    pide el tipo a mano.
- **Interfaz** (Mi Luz y su comparación):
  - Campo «Fecha de la factura», por defecto hoy.
  - IVA e impuesto eléctrico salen solos y se muestran con su motivo («10 %: potencia de hasta 10 kW, del 22/03 al 31/05/2026,
    RDL 7/2026»).
  - Una casilla «Usar los tipos de mi factura (Canarias, Ceuta, Melilla…)» muestra los dos campos actuales para escribirlos a mano.
    Sale marcada sola si la fecha no tiene datos, con un aviso.
  - Casilla «Tengo bono social como vulnerable severo», solo si cambia el resultado en la fecha elegida.
  - El aviso de caducidad sigue como hoy.

## Restricciones

- Cifras solo de `docs/PARAMETROS-VERIFICADOS.md`; todo lo leído se anota allí con fuente y fecha.
- Los datos, en `data/normativa/`, leídos solo desde las librerías.
- Commits pequeños que compilen; comprobación con `npx nx run-many -t test build lint`.
- Accesibilidad: axe sin errores en las pantallas tocadas.

## Decisiones propias (para revisar)

- Registro de consultas en `docs/fuentes/casos-oficiales/` y scripts en `scripts/casos-oficiales/`, fuera de los tests.
- Fecha de la factura por defecto: hoy.
- Si un simulador cambia o deja de funcionar durante el trabajo, ese caso pasa a «calculado a mano», y se dice.

## Lo que queda al plan

Las cifras concretas de cada caso, el código de la serie del INE del IPC de la electricidad, el nombre de la función nueva de
impuestos y la redacción exacta de la interfaz.
