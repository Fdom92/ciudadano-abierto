# Mi Nómina
> ¿Cuánto voy a cobrar al mes?

Pasa del salario bruto anual al neto de cada paga, con el desglose de cotizaciones y retención de IRPF. También compara dos salarios
(«¿cuánto de una subida me llega al bolsillo?»).

## Cómo funciona
1. **Cotizaciones del trabajador**: la base mensual (bruto anual entre 12, entre la base mínima y la máxima) por los tipos del trabajador
   (contingencias comunes, desempleo según el contrato, formación profesional y MEI), más la cotización de solidaridad si se supera la base máxima.
2. **Retención de IRPF**: el algoritmo oficial de la AEAT. Al bruto se le restan cotizaciones, otros gastos y la reducción por rendimientos
   del trabajo; se aplica la escala a esa base y se resta la escala sobre el mínimo personal y familiar. El tipo resultante se trunca a dos decimales.
3. **Neto**: bruto menos cotizaciones y retención, repartido en 12 o 14 pagas (las extra no llevan cotización mensual).

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas: nómina y comparar | `src/app/pages/home.ts`, `src/app/pages/compare.ts` |
| Datos personales del formulario → entrada del cálculo | `src/app/pages/person.ts` |
| Cálculo de la nómina | `libs/calculators/src/lib/nomina.ts` (`calcularNomina`) |
| Retención de IRPF | `libs/calculators/src/lib/irpf-retencion.ts` (`calcularRetencion`) |
| Tipos, bases y tablas | `data/normativa/cotizacion-general.json` e `irpf-retenciones.json`, leídos en `libs/calculators/src/lib/parametros.ts` |

## Datos y fuentes
Algoritmo de retenciones de la AEAT y Orden de cotización del año, anotados en `docs/PARAMETROS-VERIFICADOS.md`. Los tests
(`irpf-retencion.spec.ts`, `nomina.spec.ts`) incluyen casos contrastados con el simulador oficial de la AEAT.

## Límites
- La retención es un adelanto, no el impuesto final de la declaración.
- Retribución fija: sin horas extra, retribución en especie, regularizaciones ni anualidades.

## Desarrollo
`npx nx serve mi-nomina` · `npx nx test mi-nomina` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
