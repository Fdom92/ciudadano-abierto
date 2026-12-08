# Bloques 1 y 4 de la 1.5: catálogo de series ampliado y herramientas que lo usan

Fecha: 07/12/2026 · Rama: `release/1.5`

## Objetivo

Ampliar el catálogo de series para que una misma pregunta se pueda contestar con varias medidas oficiales y se vea que la respuesta
depende de cuál se use. Ejemplos: salario medio o mediano, IPCA general o por grupos, y pensión media de todas las clases o solo de jubilación.
Después, usar el catálogo en tres herramientas.

## Situación actual

- `data/historico.json`: 65 series de Eurostat, de `scripts/data/actualizar-series.py` (una línea por serie; se actualiza cada lunes).
- `data/calidad.json`: series nacionales cortas, de `actualizar-ine.py` (EPA) y `actualizar-pensiones.py`. Pensión media solo de 2022
  a 2025, porque el libro mensual de la Seguridad Social empieza en 2022. Salario medio y mediano de la EPA, solo de 2020 a 2025.
- Ninguna serie dice si es nivel, tasa o índice, ni si está en euros corrientes o constantes. Cada análisis lo sabe por su cuenta.

## Fuentes comprobadas hoy (respuesta real de la API)

| Familia | Tabla y filtros | Años |
|---------|-----------------|------|
| IPCA por grupos COICOP 02 a 12, energía, servicios e inflación subyacente | Eurostat `prc_hicp_aind`, `coicop` CP02…CP12, NRG, SERV, TOT_X_NRG_FOOD, `unit=RCH_A_AVG` | 2000–2025 |
| Nivel del IPCA (para deflactar directamente) | `prc_hicp_aind`, CP00, `INX_A_AVG` | 2000–2025 |
| Renta mediana equivalente: total, 65 años o más y de 18 a 64 | `ilc_di03`, `statinfo=MED_EI`, `unit=EUR` | 2000–2025 (con huecos) |
| Renta mediana relativa de los mayores de 65 | `ilc_pnp2`, `statinfo=R_MED_I` | 2000–2025 |
| Tasa de sustitución agregada de las pensiones | `ilc_pnp3`, `unit=PC` | 2010–2025 |
| Riesgo de pobreza por edad (menos de 18, 18–64, 65 o más) y AROPE de 65 o más | `ilc_li02`, `ilc_peps01n` | 2000/2015–2025 |
| Salario bruto y neto de una persona soltera con el salario medio | `earn_nt_net`, `ecase=P1_NCH_AW100`, `estruct` GRS/NET | 2000–2025 |
| Salario medio y mediano anual (Encuesta Anual de Estructura Salarial) | INE `EAES741` (media) y `EAES738` (mediana) | 2008–2024 |
| Pensión media de jubilación y de todas las clases | Seguridad Social, «Histórico de estadísticas de pensiones», fichero mensual de diciembre por CCAA (fila TOTAL) | 2008–2021, más el libro actual 2022– |

Pendiente de comprobar al implementar: los ficheros históricos de la Seguridad Social dan las pensiones «a 1 de diciembre» y el libro
actual «a 31 de diciembre». Si en los años comunes (2022) no coinciden, no se empalman: quedan como dos series y se avisa.

Fuera de este bloque: el IPC del INE. Es mensual, y sus grupos cambian de clasificación en 2026 (ECOICOP v2). Para la media anual
habría que calcularla nosotros, y el IPCA de Eurostat ya da grupos comparables desde 2000.

## Bloque 1: catálogo y metadatos

1. **Eurostat (≈ 25 series):** las filas de la tabla anterior, añadidas a `actualizar-series.py` con su nota. Siempre con la comparación UE-27.
2. **Fuentes nacionales (4 series largas):**
   - `salario-medio-anual` y `salario-mediano-anual` (EES), añadidas al script del INE.
   - `pension-media` y `pension-media-jubilacion` alargadas hasta 2008 con un script nuevo `actualizar-pensiones-historico.py`. Recorre
     el histórico, se ejecuta una vez y no entra en la actualización semanal, porque esos años ya no cambian.
3. **Metadatos:** fichero nuevo `data/catalogo-series.json`, independiente de los scripts de descarga para que las actualizaciones no
   los borren. Por cada serie:
   - `medida`: nivel, tasa de variación, índice, porcentaje o recuento.
   - `precios`: corrientes, constantes o no aplica.
   - `frecuencia` y `base` (en los índices).
   - `familia`: precios, salario, pensión, renta, pobreza…, para agrupar medidas alternativas de lo mismo.
   Un test exige que todas las series de `historico.json` y `calidad.json` tengan entrada, y que no haya entradas sin serie.
4. **Reglas para combinar series** en `@ca/analysis`, con tests:
   - Solo se deflacta un nivel en euros corrientes.
   - Una tasa de variación se encadena para pasarla a índice; no se pasa a base 100 directamente.
   - Nunca se divide entre series de medida distinta.
   - Solo se usan los años comunes, sin rellenar huecos.
   - Los análisis existentes pasan a usar estas reglas. Su resultado no cambia, y los tests lo comprueban.

## Bloque 4: herramientas

1. **Mi Poder Adquisitivo, «¿con qué precios?»:**
   - Selector entre toda la cesta (por defecto) y los grupos del IPCA.
   - Debajo del resultado, una tabla con el mismo cálculo para cada grupo. Así se ve cuánto cambia la conclusión según en qué se gaste.
   - Aviso: un grupo no es la inflación personal de nadie.
2. **Observatorio, pensiones frente a salarios con series largas:**
   - El análisis `pensiones-salarios` pasa de 4 años a 2008–2024.
   - Análisis nuevo, «Poder adquisitivo de pensionistas y trabajadores: depende de la medida». Es una tabla de variaciones reales entre
     2008 y el último año común: filas con pensión media, pensión de jubilación, salario medio, salario mediano, renta mediana de 65 o
     más y de 18 a 64; columnas con el IPCA general y el de los grupos que más pesan en cada caso.
   - Sin frases causales. Cada cifra se marca como dato oficial o como cálculo propio.
3. **«A igual salario real» (`irpf-salario-real`, hoy pendiente):**
   - Parámetros de 2019 verificados en el BOE: escala y reducciones de retención, y cotización del trabajador. Se añaden como periodo de
     2019 en `irpf-retenciones.json` y `cotizacion-general.json`, con su entrada en `PARAMETROS-VERIFICADOS.md`.
   - Las calculadoras aceptan el ejercicio como parámetro.
   - En Mi Nómina: «Con un sueldo equivalente en 2019 (descontada la inflación), habrías pagado X de IRPF y cotizaciones; hoy pagas Y».
   - En el Observatorio: la curva por nivel de salario.
   - Es la parte con más riesgo, porque son cifras normativas nuevas. Va la última. Si algún parámetro de 2019 no se puede leer en el
     BOE, queda pendiente y no se publica.

## Orden de trabajo (cada paso, un commit que compila)

1. `catalogo-series.json`, su test y las reglas para combinar en `@ca/analysis`.
2. Series de Eurostat, con su entrada en el catálogo.
3. Salarios EES (INE).
4. Pensiones 2008–2021 (Seguridad Social), con la comprobación del empalme.
5. Mi Poder Adquisitivo por grupos.
6. Observatorio: `pensiones-salarios` largo y el análisis «depende de la medida».
7. IRPF y cotización de 2019; «a igual salario real» en Mi Nómina y el Observatorio.
8. `data/README.md`, `docs/OBSERVATORIO-ANALISIS.md`, `PARAMETROS-VERIFICADOS.md`, `ROADMAP.md` y `CHANGELOG.md`.

## Pruebas

- Tests unitarios de las reglas de combinación y del catálogo.
- Tests de los análisis con datos reales.
- Prueba en navegador de Mi Poder Adquisitivo y del Observatorio, con axe.
- `npx nx run-many -t test build lint`.
