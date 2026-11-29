# Mi Nómina

Saber cuánto vas a cobrar al mes a partir del salario bruto.

## Qué hace
- Neto por paga ordinaria y extra, neto anual y tipo de retención
- Desglose de cotizaciones y retención
- Comparación de dos salarios

## De dónde salen los datos
Algoritmo de retenciones de la AEAT para 2026 y cotizaciones de la Orden PJC/297/2026 (`@ca/calculators`).

## Límites
- La retención no es el impuesto final
- Cotizaciones 2026 pendientes de recomprobar en el BOE
- Sin horas extra, especie, regularizaciones ni anualidades

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve mi-nomina`
- Tests: `npx nx test mi-nomina`
- Build: `npx nx build mi-nomina` (el sitio completo: `npm run build:pages`)
