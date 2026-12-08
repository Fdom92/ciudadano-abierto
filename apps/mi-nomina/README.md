# Mi Nómina
> ¿Cuánto voy a cobrar al mes?

Pasa del salario bruto anual al neto de cada paga, con el desglose de cotizaciones y retención de IRPF, también con retribución flexible.
Compara dos salarios («¿cuánto de una subida o de una oferta me llega al bolsillo?»), cada uno con su retribución flexible.

## Cómo funciona
1. **Cotizaciones del trabajador**: la base mensual (bruto anual entre 12, entre la base mínima y la máxima) por los tipos del trabajador
   (contingencias comunes, desempleo según el contrato, formación profesional y MEI), más la cotización de solidaridad si se supera la base máxima.
2. **Retención de IRPF**: el algoritmo oficial de la AEAT. Al bruto se le restan cotizaciones, otros gastos y la reducción por rendimientos
   del trabajo; se aplica la escala a esa base y se resta la escala sobre el mínimo personal y familiar. El tipo resultante se trunca a dos decimales.
3. **Neto**: bruto menos cotizaciones y retención, repartido en 12 o 14 pagas (las extra no llevan cotización mensual).
4. **Retribución flexible** (opcional): parte del bruto en especie (comida, transporte, seguro médico, guardería, formación). Cotiza igual
   que el sueldo, salvo la formación exigida por el puesto; en IRPF no tributa hasta los límites de la ley, y lo que pasa de ellos sí. El
   resultado separa el neto en dinero del recibido en especie, dice cuánto IRPF se ahorra y avisa si la especie pasa del 30 % del salario.
5. **Con el mismo sueldo real en 2019**: el bruto se pasa a euros de 2019 con el IPCA de Eurostat (`data/historico.json`, que solo se
   descarga al escribir un sueldo) y se calcula con las cotizaciones y la retención de 2019, con la misma edad y la misma familia. Se
   compara el porcentaje que se llevan cotizaciones e IRPF y el neto en euros de hoy. No aparece con retribución flexible (sus límites de
   2019 no están leídos).

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas: nómina y comparar | `src/app/pages/home.ts`, `src/app/pages/compare.ts` |
| Datos personales del formulario → entrada del cálculo | `src/app/pages/person.ts` |
| Campos de la retribución flexible | `src/app/pages/flexible.ts` |
| Comparación con 2019 | `src/app/pages/salario-real.ts` (`igualSalarioReal`) |
| Cálculo de la nómina, con retribución flexible | `libs/calculators/src/lib/nomina.ts` (`calcularNomina`) |
| Límites de la retribución flexible | `data/normativa/retribucion-flexible.json` |
| Retención de IRPF | `libs/calculators/src/lib/irpf-retencion.ts` (`calcularRetencion`) |
| Tipos, bases y tablas | `data/normativa/cotizacion-general.json` e `irpf-retenciones.json`, leídos en `libs/calculators/src/lib/parametros.ts` |

## Datos y fuentes
Algoritmo de retenciones de la AEAT y Orden de cotización del año; para 2019, la Ley del IRPF y su Reglamento en la redacción de ese año y la Orden TMS/83/2019, anotados en `docs/PARAMETROS-VERIFICADOS.md`. Los tests
(`irpf-retencion.spec.ts`, `nomina.spec.ts`) incluyen casos contrastados con el simulador oficial de la AEAT, y las cotizaciones,
casos **calculados a mano** desde la Orden PJC/297/2026 (base mínima y máxima, contrato temporal y solidaridad; cada concepto al céntimo).

## Límites
- La retención es un adelanto, no el impuesto final de la declaración.
- Retribución fija: sin horas extra, regularizaciones ni anualidades.
- Retribución flexible: el seguro médico se reparte por igual entre las personas cubiertas; no comprueba los requisitos de cada concepto
  (días con dietas, centro autorizado, uso exclusivo del transporte público).

## Desarrollo
`npx nx serve mi-nomina` · `npx nx test mi-nomina` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
