# Exactitud comprobada (bloque 5 de la 1.5) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Contrastar Mi Hipoteca y Mi Luz con los simuladores oficiales (Banco de España, CNMC), declarar y completar los casos
calculados a mano de cotizaciones y RETA, y hacer que Mi Luz ponga el IVA y el impuesto eléctrico según la fecha de la factura.

**Architecture:** Los casos oficiales se capturan con scripts Playwright (`scripts/casos-oficiales/`) que guardan cada consulta en
`docs/fuentes/casos-oficiales/`; los valores esperados se copian a los `spec` de `libs/calculators`. Los tipos de la electricidad por
fecha salen de `data/normativa/iva.json` e `impuesto-electricidad.json` mediante una función nueva de `@ca/calculators` que usa Mi Luz.

**Tech Stack:** Nx, Angular (signals, zoneless), Vitest, Playwright (preinstalado; `require('playwright')`).

**Spec:** `docs/superpowers/specs/2026-12-07-exactitud-comprobada-design.md`

## Global Constraints

- Cifras normativas solo de `docs/PARAMETROS-VERIFICADOS.md`; todo lo leído se anota allí con fuente, artículo y fecha de consulta.
- Datos en `data/`, leídos solo desde las librerías; las apps no importan `@ca/datos/*`.
- Nombre de cada `describe` de casos: «contrastado con el simulador del Banco de España (07/12/2026)», «contrastado con el simulador
  de la CNMC (AAAA-MM-DD)» o «calculado a mano desde la Orden PJC/297/2026». Un valor «oficial» solo puede salir del simulador.
- El valor esperado de un test nunca se obtiene ejecutando la fórmula del código.
- Datos de prueba genéricos: nada personal del usuario. Código postal de los casos de la CNMC: 28001.
- Commits pequeños que compilen, con el pie de atribución de la sesión. Comprobación final: `npx nx run-many -t test build lint`.
- Interfaz en español; axe sin errores en las pantallas tocadas.

## Review Focus

1. Fecha de factura en un mes con rebaja condicionada cuya condición no se pudo leer → Mi Luz pide los tipos a mano y lo avisa; nunca
   aplica en silencio el tipo general ni el reducido (tests en Task 5 y Task 7).
2. La fecha por defecto es hoy (diciembre de 2026, mes condicionado): la pantalla inicial debe ser coherente con el punto 1 (Task 7).
3. Límites: potencia exactamente 10 kW y los días 2026-03-22 y 2026-05-31 cuentan como rebajados (Task 5).
4. Céntimos de la hipoteca: si el Banco de España redondea cada fila del cuadro y nosotros no, se corrige el cálculo o se documenta
   por qué no; nunca se amplía la tolerancia en silencio (Task 1).
5. Comparación de Mi Luz: las dos facturas usan la misma fecha y cambian juntas (Task 7).

---

### Task 1: Mi Hipoteca contra el simulador del Banco de España

**Files:**
- Create: `scripts/casos-oficiales/bde-prestamo.mjs`, `docs/fuentes/casos-oficiales/bde-prestamo.json`
- Modify: `libs/calculators/src/lib/prestamo.spec.ts` (y `prestamo.ts` solo si un caso revela un error)

**Interfaces:**
- Consumes: `cuotaMensual`, `amortizar(e: EntradaPrestamo, anticipadas?)`, `amortizarHipoteca(capital, c: CondicionesHipoteca, anticipadas?)`.
- Produces: nada para otras tareas.

- [ ] **Step 1: Script de captura.** `node scripts/casos-oficiales/bde-prestamo.mjs` abre `https://app.bde.es/asb_spa/#/es/cuota/form`,
  rechaza las cookies (botón «Rechazar»), escribe cada caso con teclado en los campos (`p-inputnumber`; `fill` no dispara el cálculo),
  pulsa «Calcular» y guarda la petición y la respuesta de `getCuotaSimulation.action`. Para las anticipadas usa el simulador
  «Cuota a pagar … si hay amortización parcial anticipada» (enlace en `https://clientebancario.bde.es/pcb/es/menu-horizontal/podemosayudarte/simuladores/`).
  Escribe en el JSON, por caso: `url`, `consultado`, `entrada`, `cuota`, `intereses`, `total` y las filas de los meses 1, 12, 60, 61 y
  la última. Casos:
  - A: 150.000 €, 3 %, 30 años (esperado: cuota 632,41; intereses 77.665,33)
  - B: 200.000 €, 2,5 %, 25 años
  - C: mixta, 180.000 €, 2 %, 30 años, tipo posterior 3,5 % desde el año 5 (anotar si el cambio ocurre en el mes 49 o en el 61)
  - D: caso A con 10.000 € anticipados en el mes 24, reduciendo cuota
  - E: caso A con 10.000 € anticipados en el mes 24, reduciendo plazo
- [ ] **Step 2: Tests.** `describe('contrastado con el simulador del Banco de España (07/12/2026)')` con un `it` por caso: `cuota` igual
  al céntimo (`toBeCloseTo(x, 2)`), `totalIntereses` igual al céntimo, `pendiente` de las filas capturadas igual al céntimo; en D la
  cuota nueva y en E el número de meses. C se modela con `amortizarHipoteca` modalidad `mixta` y `mesesFijos` según lo anotado.
- [ ] **Step 3: Ejecutar** `npx nx test calculators`. Si hay diferencias de céntimos por redondeo por fila, ajustar `amortizar` para
  redondear como el Banco de España (y comprobar que los tests antiguos siguen pasando) o, si no procede, dejarlo explicado en el test.
- [ ] **Step 4: Commit** «Mi Hipoteca contrastada con el simulador del Banco de España».

### Task 2: Cotizaciones de Mi Nómina, calculadas a mano desde la Orden

**Files:**
- Modify: `libs/calculators/src/lib/nomina.spec.ts`

**Interfaces:** Consumes `calcularNomina(e: EntradaNomina, ejercicio?)`. Produces nada.

- [ ] **Step 1: Releer** la Orden PJC/297/2026 (arts. 2, 3, 4 y 33; cotización de solidaridad) en el BOE y confirmar las cifras ya
  anotadas en `docs/PARAMETROS-VERIFICADOS.md` (tipos trabajador 4,70 / 1,55 o 1,60 / 0,10 / MEI 0,15; base máxima 5.101,20; mínima
  grupos 4–7 1.424,40; solidaridad 0,19 / 0,21 / 0,24 %).
- [ ] **Step 2: Tests** en `describe('cotizaciones calculadas a mano desde la Orden PJC/297/2026')` (14 pagas, indefinido salvo que se
  diga). Cada `it` lleva en comentario la cuenta:
  - 18.000 €: base 1.500 €/mes, cotización anual 18.000 × 6,50 % = **1.170,00**
  - 15.000 €: base mínima 1.424,40, cotización 1.424,40 × 12 × 6,50 % = **1.111,03**
  - 18.000 € temporal: 18.000 × 6,55 % = **1.179,00**
  - base máxima justa: bruto 61.214,40 → base 5.101,20, cotización **3.978,94**, solidaridad 0
  - un sueldo en cada tramo de solidaridad (bruto mensual prorrateado de 5.400, 6.000 y 8.000 €): cuota de solidaridad hecha a mano
    por tramos sobre lo que excede de 5.101,20, en el comentario
- [ ] **Step 3:** Renombrar los `it` ya existentes que son cuentas a mano para que lo digan; no duplicarlos.
- [ ] **Step 4:** `npx nx test calculators` en verde. Si un caso no cuadra, el error está en el código o en la cuenta: se decide releyendo la Orden.
- [ ] **Step 5: Commit** «Cotizaciones: casos calculados a mano desde la Orden PJC/297/2026».

### Task 3: RETA, calculado a mano y la discrepancia del 31,40 %

**Files:**
- Modify: `libs/calculators/src/lib/hogar-energia-autonomo.spec.ts`, `docs/PARAMETROS-VERIFICADOS.md`

**Interfaces:** Consumes `tramoReta(rendimientoNetoMensual)`, `cuotaReta(rendimientoNetoMensual, base?, baseMinimaLegal?)`. Produces nada.

- [ ] **Step 1: Releer** la Orden PJC/297/2026, art. 18 (tabla y tipos del RETA). Si los tipos suman 31,50 %, anotar en
  `PARAMETROS-VERIFICADOS.md` que la guía de Import@ss (https://portal.seg-social.gob.es/wps/portal/importass/importass/Colectivos/Trabajo+Autonomo/guia,
  «¿Cómo se calcula la cuota mensual a pagar?», 07/12/2026) dice 31,40 % y manda la Orden. Si la Orden dice otra cosa, corregir
  `data/normativa/` y avisar.
- [ ] **Step 2: Tests** en `describe('RETA calculado a mano desde la Orden PJC/297/2026, art. 18')`, con base mínima del tramo y cuota al 31,50 %:
  - 670,00 → tabla reducida, tramo 1, base 653,59, cuota **205,88**
  - 670,01 → reducida, tramo 2, base 718,95, cuota **226,47**
  - 1.166,69 → reducida, tramo 3, base 849,67, cuota **267,65**
  - 1.166,70 → general, tramo 1, base 950,98, cuota **299,56**
  - 6.000,00 → general, tramo 11, base 1.732,03, cuota **545,59**
  - 6.000,01 → general, tramo 12, base 1.928,10, cuota **607,35**
  (Comprobar la numeración de tramos con la Orden: la tabla reducida tiene los tramos 1 a 3 y la general los tramos 1 a 12.)
- [ ] **Step 3:** Renombrar los tests a mano existentes del RETA (7 % y 3 % de gastos genéricos) para declararlo.
- [ ] **Step 4:** `npx nx test calculators` en verde. **Commit** «RETA: límites de tramo calculados a mano; discrepancia de la guía anotada».

### Task 4: Normativa de la electricidad por fecha, leída en la fuente

**Files:**
- Modify: `data/normativa/iva.json`, `data/normativa/impuesto-electricidad.json`, `libs/calculators/src/lib/parametros.ts`,
  `libs/calculators/src/lib/parametros.spec.ts`, `docs/PARAMETROS-VERIFICADOS.md`, `apps/mi-luz/src/app/pages/home.ts` (solo para que compile)

**Interfaces:**
- Produces (en el periodo 2026 de cada fichero), tipos inferidos en `parametros.ts`:
  - `IVA.electricidadReducida: RebajaElectricidad[]`, que sustituye a `electricidadReducido`.
  - `IMPUESTO_ELECTRICIDAD.rebajas: RebajaElectricidad[]`, que absorbe `rebajasCondicionadas`.
  - `interface RebajaElectricidad { tipo: number; desde: string; hasta: string; norma: string; potenciaMaximaKw?: number;
    vulnerableSevero?: boolean; condicion?: { texto: string; cumplida: boolean | null; fuente?: { titulo: string; url: string; consultado: string } } }`
    (`vulnerableSevero: true`: también se aplica al vulnerable severo con cualquier potencia; `cumplida: null`: sin resolver).

- [ ] **Step 1: Leer** en el BOE: Ley 37/1992, art. 75.Uno.7.º (devengo); RDL 7/2026 (BOE-A-2026-6544) arts. 40 y 42; RDL 18/2026
  (BOE-A-2026-14112) y RDL 25/2026 (BOE-A-2026-20265), artículos de IVA y de impuesto eléctrico y sus preámbulos. Anotar si los RDL 18 y 25
  rebajan también el IVA.
- [ ] **Step 2: Leer en el INE** la variación anual del IPC de la electricidad (subclase de electricidad, API
  `servicios.ine.es/wstempus/js/ES/...`) de los meses que deciden cada condición (abril → junio; junio → agosto; julio → septiembre;
  septiembre → noviembre; octubre → diciembre). Cada condición: `cumplida` true/false con su fuente, o `null` si el dato no se puede leer.
  Contrastar junio y septiembre con lo que dicen los preámbulos (no se aplicaron).
- [ ] **Step 3: Test** en `parametros.spec.ts`: cada `RebajaElectricidad` tiene `desde <= hasta`, `norma` no vacía, y toda `condicion`
  con `cumplida !== null` tiene `fuente`. Ejecutar: falla.
- [ ] **Step 4:** Reescribir los dos ficheros con la forma nueva (meses condicionados como rebajas de un mes con `condicion`; en el IVA,
  `potenciaMaximaKw: 10` y `vulnerableSevero: true` según el art. 42.a), ajustar `parametros.ts` y el texto de ayuda de Mi Luz
  (`home.ts`, que hoy lee `rebajasCondicionadas` y `electricidadReducido`). Anotar todo en `PARAMETROS-VERIFICADOS.md`.
- [ ] **Step 5:** `npx nx run-many -t test build -p calculators mi-luz` en verde. **Commit** «IVA e impuesto eléctrico de 2026 por fechas, con las condiciones resueltas con el INE».

### Task 5: `tiposElectricidad`, los tipos de una fecha

**Files:**
- Modify: `libs/calculators/src/lib/energia.ts` (quitar `ivaElectricidad2026`), `libs/calculators/src/lib/hogar-energia-autonomo.spec.ts`

**Interfaces:**
- Consumes: `IVA`, `IMPUESTO_ELECTRICIDAD`, `RebajaElectricidad` (Task 4).
- Produces:
  ```ts
  export interface TiposElectricidad { ivaPct: number; impuestoElectricoPct: number; motivoIva: string; motivoImpuesto: string }
  export function tiposElectricidad(fechaIso: string, potenciaKw: number, vulnerableSevero = false): TiposElectricidad | null;
  ```
  `null` si el año de la fecha no tiene periodo en `iva.json`, o si cae en una rebaja con `condicion.cumplida === null`. Una rebaja
  con `cumplida === false` no se aplica. Límites `desde` y `hasta` inclusivos. `motivo*`: texto corto con el tipo, las fechas y la
  norma («10 %: potencia de hasta 10 kW, del 22/03 al 31/05/2026 (Real Decreto-ley 7/2026, art. 42)»), o «tipo general».

- [ ] **Step 1: Tests** (sustituyen los de `ivaElectricidad2026`):
  - `('2026-04-15', 4.6)` → IVA 10, impuesto 0,5
  - `('2026-03-21', 4.6)` → IVA 21, impuesto `IMPUESTO_ELECTRICIDAD.tipoGeneral`
  - `('2026-03-22', 10)` y `('2026-05-31', 10)` → IVA 10
  - `('2026-04-15', 10.01)` → IVA 21, impuesto 0,5; con `vulnerableSevero` → IVA 10
  - `('2026-06-15', 4.6)` → generales (la condición de junio no se cumplió)
  - `('2025-12-31', 4.6)` y `('2027-01-15', 4.6)` → `null`
  - si en los datos queda algún mes con `cumplida: null`, un día de ese mes → `null`
- [ ] **Step 2:** Ejecutar: fallan. **Step 3:** Implementar. **Step 4:** `npx nx test calculators` en verde.
- [ ] **Step 5: Commit** «tiposElectricidad: IVA e impuesto eléctrico según la fecha».

### Task 6: Mi Luz contra el simulador de la CNMC

**Files:**
- Create: `scripts/casos-oficiales/cnmc-factura.mjs`, `docs/fuentes/casos-oficiales/cnmc-factura.json`
- Modify: `libs/calculators/src/lib/hogar-energia-autonomo.spec.ts` (y `energia.ts` solo si un caso revela un error)

**Interfaces:** Consumes `calcularFactura(e: EntradaFactura)`, `tiposElectricidad` (Task 5). Produces nada.

- [ ] **Step 1: Script.** Abre `https://comparador.cnmc.gob.es/facturaluz/inicio/`, «Denegar» cookies, primer botón «EMPEZAR»
  (contador tradicional), rellena fecha de inicio y fin, código postal 28001, consumos punta/llano/valle, potencias punta/valle 4,6 kW,
  sin bono social, y continúa hasta la factura. Guarda por caso todas las líneas de la factura (concepto e importe), la base y el tipo de
  cada impuesto y el total, con `url` y `consultado`. Casos (fechas de la factura = fin del periodo):
  - abril de 2026 (del 01/04 al 30/04), 270 kWh repartidos 30/30/40 % → IVA 10, impuesto 0,5
  - julio de 2026, mismo consumo → tipos generales
  - abril de 2026 con 1.200 kWh (para que salte el mínimo de 1 €/MWh)
  - agosto y noviembre de 2026 (meses condicionados resueltos en Task 4)
- [ ] **Step 2: Tests** `describe('contrastado con el simulador de la CNMC (fecha de consulta)')`: cada caso pasa a `calcularFactura`
  los importes de la CNMC (energía como un término con `precioKwh = importe / kwh`, potencia igual, el resto en `otros` con
  `enBaseImpuestoElectrico` según la base que muestra la CNMC) y los tipos de `tiposElectricidad(fechaFin, 4.6)`. Se espera, al
  céntimo, el impuesto eléctrico, el IVA y el total de la CNMC, y que `tiposElectricidad` dé los mismos tipos que aplicó la CNMC.
- [ ] **Step 3:** `npx nx test calculators` en verde, o corregir `calcularFactura` si la CNMC trata un concepto de otra forma
  (por ejemplo, qué entra en la base del impuesto) y anotarlo con el artículo.
- [ ] **Step 4: Commit** «Mi Luz contrastada con el simulador de la CNMC».

### Task 7: Mi Luz pone los impuestos según la fecha

**Files:**
- Modify: `apps/mi-luz/src/app/pages/tarifa.ts`, `home.ts`, `compare.ts`
- Create: `apps/mi-luz/src/app/pages/tarifa.spec.ts`

**Interfaces:**
- Consumes: `tiposElectricidad` (Task 5).
- Produces: `Tarifa` gana `fecha: string` (ISO, por defecto hoy), `vulnerableSevero: boolean`, `tiposManuales: boolean`;
  `ivaPct` e `impuestoElectricoPct` pasan a ser los tipos escritos a mano.
  `export function tiposDeTarifa(t: Tarifa): { ivaPct: number; impuestoElectricoPct: number; motivo: string | null; sinDatos: boolean }`
  (manuales si `tiposManuales` o si `tiposElectricidad` da `null`; entonces `sinDatos` es true solo en el segundo caso);
  `aFactura(t)` usa `tiposDeTarifa`.

- [ ] **Step 1: Tests** en `tarifa.spec.ts`:
  - fecha 2026-04-15, 4,6 kW → `ivaPct` 10, `impuestoElectricoPct` 0,5, `motivo` no nulo, `sinDatos` false
  - `tiposManuales: true` con 7 % de IGIC escrito → usa 7 aunque la fecha tenga datos
  - fecha 2027-01-15 → usa los tipos manuales y `sinDatos` true
  - `aFactura` de dos tarifas con la misma fecha → mismos tipos
- [ ] **Step 2:** Ejecutar: fallan. **Step 3: Implementar** `tarifa.ts`; en `home.ts` y `compare.ts`:
  - campo «Fecha de la factura» (en la comparación, uno solo para las dos);
  - texto con el motivo de cada tipo;
  - casilla «Usar los tipos de mi factura (Canarias, Ceuta, Melilla…)» que muestra los dos campos actuales;
  - aviso «No tenemos los tipos de esa fecha: escribe los de tu factura» cuando `sinDatos`;
  - casilla «Tengo bono social como vulnerable severo» solo si cambia el IVA en esa fecha;
  - actualizar `updated` de las fuentes.
- [ ] **Step 4:** `npx nx run-many -t test build lint -p mi-luz` en verde; navegador con axe (script del bloque anterior adaptado):
  fecha por defecto, abril de 2026, 2027 y la casilla manual; sin errores de axe ni de consola.
- [ ] **Step 5: Commit** «Mi Luz: IVA e impuesto eléctrico según la fecha de la factura».

### Task 8: Documentación y cierre de la 1.5

**Files:** `CHANGELOG.md`, `docs/ROADMAP.md`, `data/README.md`, `apps/mi-luz/README.md` y `ROADMAP.md`, `apps/mi-hipoteca/README.md`,
`apps/mi-autonomo/README.md`, `apps/mi-nomina/README.md`, `CONTRIBUTING.md`.

- [ ] **Step 1:**
  - **CHANGELOG** (1.5): entrada «Exactitud comprobada».
  - **ROADMAP:** bloque 5 hecho y 1.5 completa; quitar la 1.2 de «Próximas versiones».
  - **README de cada app:** origen de sus casos (oficial o a mano).
  - **CONTRIBUTING:** receta «Rehacer los casos oficiales» (`node scripts/casos-oficiales/<script>.mjs`, copiar los valores al `spec`, anotar la fecha).
- [ ] **Step 2:** `npx nx run-many -t test build lint` en verde; commit «Documentación del bloque 5 de la 1.5»; `git push origin release/1.5`.
- [ ] **Step 3:** Informar y preguntar si se fusiona `release/1.5` y con qué fecha (no fusionar sin permiso).
