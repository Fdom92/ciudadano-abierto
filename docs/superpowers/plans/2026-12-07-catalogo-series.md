# Catálogo de series ampliado y herramientas que lo usan · Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ampliar `data/historico.json` y `data/calidad.json` con unas 30 series y anotarlas con metadatos. Con ellas, Mi Poder
Adquisitivo calculará por grupos de gasto, el Observatorio comparará pensiones y salarios desde 2008 y se podrá comparar el IRPF
«a igual salario real».

**Architecture:**
- Las series siguen en los JSON actuales, generados por los scripts de `scripts/data/`.
- Los metadatos van en `data/catalogo-series.json`, aparte, y se exponen tipados desde `@ca/data-access`.
- Las reglas para combinar series viven en `@ca/analysis`.
- Las apps solo leen a través de las librerías.

**Tech Stack:** Python 3 con la biblioteca estándar (scripts), Angular con signals, Vitest y Nx.

**Spec:** `docs/superpowers/specs/2026-12-07-catalogo-series-design.md`

## Global Constraints

- Todo el contenido y la interfaz, en español.
- Cifras normativas: solo las de `docs/PARAMETROS-VERIFICADOS.md`. Nunca inventar datos, URLs ni requisitos legales.
- No se rellenan huecos: un año sin dato queda en `null`.
- Observatorio:
  - Solo cifras oficiales.
  - Cada cifra se marca como `oficial` o `calculo`.
  - Sin frases causales.
- Commits pequeños: el repositorio compila después de cada uno (`npx nx run-many -t test build lint`).
- Rama `release/1.5`. Sin force-push.

## Review Focus

- Una serie nueva sin entrada en el catálogo, o una entrada sin serie: el test del catálogo debe fallar (Task 1).
- Un grupo del IPCA sin dato en un año del intervalo: Mi Poder Adquisitivo dice «sin dato» y no calcula con años parciales (Task 5).
- Pensiones de 2022 distintas entre el histórico (1 de diciembre) y el libro (31 de diciembre): no se empalman (Task 4).
- Parámetros de 2019 no verificables en el BOE: el análisis `irpf-salario-real` sigue pendiente y Mi Nómina no muestra la comparación (Task 7).
- Los análisis existentes no cambian de resultado al pasar a las reglas comunes (Task 1).

---

### Task 1: Catálogo de metadatos y reglas de combinación

**Files:**
- Create: `data/catalogo-series.json`
- Create: `libs/data-access/src/lib/catalogo-series.ts` (+ export en `index.ts`)
- Create: `libs/data-access/src/lib/catalogo-series.spec.ts`
- Modify: `libs/analysis/src/lib/analysis.ts` (`puedeDeflactar`, `puedeIndexar`)
- Modify: `libs/analysis/src/lib/analysis.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  type Medida = 'nivel' | 'tasa' | 'indice' | 'porcentaje' | 'recuento';
  interface MetaSerie {
    medida: Medida;
    precios: 'corrientes' | 'constantes' | null;
    frecuencia: 'anual' | 'trimestral';
    base?: string;
    familia: string;
  }
  CATALOGO_SERIES: Record<string, MetaSerie>  // de @ca/datos/catalogo-series.json
  metaSerie(id: string): MetaSerie | undefined
  puedeDeflactar(m: MetaSerie): boolean   // medida 'nivel' && precios 'corrientes'
  puedeIndexar(m: MetaSerie): boolean     // medida 'nivel' | 'indice'
  ```
- Familias: `precios`, `salario`, `pension`, `renta`, `pobreza`, `empleo`, `fiscalidad`, `gasto-publico`, `vivienda`, `poblacion`,
  `sanidad`, `educacion`, `energia`, `otros`.

- [ ] Test `catalogo-series.spec.ts`. Los ids de `historico.json` + `calidad.json` deben coincidir con las claves del catálogo, en los
  dos sentidos. Además, `metaSerie('inflacion-armonizada')` da `{medida:'tasa', precios:null, …}` y `metaSerie('sueldo-medio').precios`
  es `'corrientes'`.
- [ ] Test en `analysis.spec.ts`: `puedeDeflactar` es true para un nivel en euros corrientes y false para tasa, porcentaje y nivel
  constante; `puedeIndexar` es false para una tasa.
- [ ] Generar el JSON inicial para las 79 series actuales, con un script de un solo uso que deduzca la medida de `unit` (`% anual` →
  tasa, `índice` → indice, `€` → nivel…). Revisar el resultado a mano y no guardar el script.
- [ ] Implementar, pasar tests, `npx nx run-many -t test build lint`, commit.

### Task 2: Series nuevas de Eurostat

**Files:** `scripts/data/actualizar-series.py`, `data/historico.json`, `data/catalogo-series.json`

Filtros exactos (comprobados el 07/12/2026):
- `ipca-<grupo>` para CP02, CP03, CP04, CP05, CP06, CP07, CP08, CP09, CP10, CP11 y CP12, más `ipca-energia` (NRG), `ipca-servicios` (SERV)
  y `inflacion-subyacente` (TOT_X_NRG_FOOD): `prc_hicp_aind`, `unit=RCH_A_AVG`.
- `ipca-indice`: CP00, `INX_A_AVG`.
- `renta-mediana`, `renta-mediana-65`, `renta-mediana-18-64`: `ilc_di03`, `statinfo=MED_EI`, `unit=EUR`, `sex=T`, `age` TOTAL, Y_GE65 y Y18-64.
- `renta-relativa-65`: `ilc_pnp2`, `statinfo=R_MED_I`, `age=Y_GE65`, `sex=T`.
- `tasa-sustitucion-pensiones`: `ilc_pnp3`, `unit=PC`, `sex=T`.
- `pobreza-65`, `pobreza-18-64`, `pobreza-menores`: `ilc_li02`, `rskpovth=B_60`, `statinfo=MED_EI`, `unit=PC`, `sex=T`.
- `arope-65`: `ilc_peps01n`, `unit=PC`, `age=Y_GE65`, `sex=T`.
- `salario-bruto-soltero`, `salario-neto-soltero`: `earn_nt_net`, `ecase=P1_NCH_AW100`, `currency=EUR`, `estruct` GRS y NET.

- [ ] Añadir las líneas `include(...)` con nota y unidad.
- [ ] Ejecutar `python3 scripts/data/actualizar-series.py data/historico.json` y comprobar que `unavailable` está vacío y que las series
  anteriores no cambian salvo revisiones de la fuente.
- [ ] Añadir las entradas del catálogo. El test de la Task 1 pasa.
- [ ] Commit.

### Task 3: Salario medio y mediano anual (EES, INE)

**Files:** `scripts/data/actualizar-ine.py` (+ `test_actualizar_ine.py`), `data/calidad.json`, `data/catalogo-series.json`

- [ ] Test: una respuesta anual (`FK_Periodo` 28) se convierte en etiquetas `'2008'…'2024'`. Hoy el script rechaza todo lo que no es trimestral.
- [ ] Añadir `SERIES_ANUALES = {"salario-medio-anual": "EAES741", "salario-mediano-anual": "EAES738"}`. Si una serie no existe en
  `calidad.json`, se crea con nombre, unidad (`€ brutos/año`), nota y fuente (`https://www.ine.es/jaxiT3/Tabla.htm?t=28191`).
- [ ] Ejecutar con `python3 -m pytest scripts/data/test_actualizar_ine.py` y luego el script contra `data/calidad.json`.
- [ ] Añadir las entradas del catálogo (nivel, corrientes, familia `salario`). Commit.

### Task 4: Pensiones de 2008 a 2021 (Seguridad Social)

**Files:**
- Create: `scripts/data/actualizar-pensiones-historico.py`, `scripts/data/test_actualizar_pensiones_historico.py`
- Modify: `data/calidad.json`, `data/catalogo-series.json`, `data/README.md` (script de un solo uso: no entra en `datos.yml`)

**Interfaces:**
- `fila_total(filas) -> (pension_media_total, pension_media_jubilacion)`. Lee la fila `TOTAL` del fichero `CA2(12AAAA).xlsx`: la
  columna 4 es la pensión media de jubilación y la última, la pensión media total.

- [ ] Test con filas sintéticas del formato visto en `CA2(122009).xlsx`, cuya fila TOTAL da jubilación 861.49 y total 759.86.
- [ ] El script recorre `EST23/2575` → año → «Pensiones por CCAA y provincias. Total sistema» → fichero de diciembre.
- [ ] Comprobar 2022 en el histórico frente al libro (1096.37 €).
  - Si coinciden, ampliar `pension-media` y `pension-media-jubilacion`.
  - Si no, crear las series `pension-media-1dic` y `pension-media-jubilacion-1dic`, con una nota que explique la diferencia.
- [ ] Guardar por año la URL del fichero leído en `sources`.
- [ ] Catálogo, `data/README.md`, commit.

### Task 5: Mi Poder Adquisitivo por grupos de gasto

**Files:** `apps/mi-poder-adquisitivo/src/app/pages/home.ts` (+ `home.spec.ts` nuevo), `apps/mi-poder-adquisitivo/README.md`

**Interfaces:**
- `CESTAS: {id: string; nombre: string}[]`: `inflacion-armonizada` («Toda la cesta») y los `ipca-*` de la Task 2, junto con
  `precios-alimentos`, `alquileres-ipca` y `precios-energia`.
- `porCesta(historico, importe, desde, hasta): {id, nombre, inflacionAcumulada: number | null}[]`, usando `poderAdquisitivo` de `@ca/calculators`.

- [ ] Test: con datos reales, `porCesta(...)` de 2015 a 2025 devuelve un valor por grupo. Un grupo sin dato en un año del intervalo da `null`.
- [ ] Añadir un selector «¿Con qué precios?» (por defecto, toda la cesta) y la tabla «Según en qué gastes».
- [ ] Añadir el aviso «Un grupo de gasto no es la inflación de ningún hogar concreto». Fuentes por cesta.
- [ ] Revisar en el navegador con axe. Commit.

### Task 6: Observatorio: pensiones y salarios con series largas, y «depende de la medida»

**Files:**
- Modify: `libs/observatorio/src/lib/analisis/pensiones-salarios.ts`
- Create: `libs/observatorio/src/lib/analisis/poder-adquisitivo-medidas.ts`
- Modify: `libs/observatorio/src/lib/analisis/index.ts`, `analisis.spec.ts`

**Interfaces:**
- `deflactarCon(d: D, p: Point[], cesta: string, base: string): Point[]`, en `comun.ts`. Generaliza `aEurosDe`, que pasa a
  llamar a `deflactarCon(d, p, 'inflacion-armonizada', base)`.

- [ ] Test: `pensiones-salarios` empieza en 2008 si están las series largas. Usa el salario anual de la EES (anual / 12, comparado con la
  pensión × 14 / 12).
- [ ] Test: `poder-adquisitivo-medidas` produce una tabla con 6 filas (pensión media, pensión de jubilación, salario medio, salario
  mediano, renta mediana 65+, renta mediana 18–64) y 3 columnas de deflactor (IPCA general, alimentos, vivienda y energía).
  - Todas las celdas son `calculo`.
  - Cada fila usa sus propios años comunes y muestra el periodo.
- [ ] Actualizar `docs/OBSERVATORIO-ANALISIS.md` (la fila 7 pasa a hecha). Commit.

### Task 7: «A igual salario real» (IRPF y cotización de 2019)

**Files:**
- Modify: `data/normativa/irpf-retenciones.json`, `data/normativa/cotizacion-general.json` (periodo 2019), `docs/PARAMETROS-VERIFICADOS.md`
- Modify: `libs/calculators/src/lib/irpf-retencion.ts`, `nomina.ts`, `parametros.ts` (parámetros por ejercicio)
- Modify: `libs/observatorio/src/lib/analisis/pendientes.ts` → crear `irpf-salario-real.ts`
- Modify: `apps/mi-nomina/...` (bloque «Con el mismo sueldo real en 2019»)

**Interfaces:**
- `parametrosRetencion(ejercicio?: number)` y `parametrosCotizacion(ejercicio?: number)`. Sin argumento, el periodo en vigor, como hoy.
- `calcularRetencion(e, ejercicio?)` y `calcularNomina(e, ejercicio?)`.

- [ ] Leer en el BOE los textos de 2019:
  - Ley 35/2006, artículos 20, 57–61 y 63.
  - RD 439/2007, artículos 80–86.
  - Orden TMS/83/2019 (tipos de cotización y bases máxima y mínima).
  Registrar cada cifra en PARAMETROS-VERIFICADOS. **Si alguna no se puede leer, parar aquí:** `irpf-salario-real` sigue pendiente.
- [ ] Test: los resultados de 2026 no cambian (los tests actuales siguen pasando). Un caso de 2019 calculado a mano a partir de las cifras del BOE.
- [ ] Análisis `irpf-salario-real`: el mismo salario real (euros de 2019 → del último año con IPCA) por niveles de 15.000 a 60.000 €,
  con el tipo efectivo de cada año.
- [ ] Mi Nómina: la comparación aparece solo si el sueldo es positivo. Commit.

### Task 8: Documentación

- [ ] `data/README.md` (catálogo y series nuevas), `docs/ROADMAP.md` (bloques 1 y 4 hechos), `CHANGELOG.md` (1.5), y `README.md`
  de las apps tocadas.
- [ ] `npx nx run-many -t test build lint`. Commit y push.
