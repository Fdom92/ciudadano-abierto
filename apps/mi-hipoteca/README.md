# Mi Hipoteca
> ¿Cuánto me costará la hipoteca?

Cuota, intereses y total de una hipoteca fija, variable o mixta, su cuadro de amortización, el efecto de adelantar dinero y la comparación
de dos ofertas.

## Cómo funciona
1. **Cuota constante (sistema francés)**: cuota = capital × i / (1 − (1 + i)^−n), con i el tipo mensual y n el número de cuotas.
2. **Cuadro de amortización**: mes a mes, intereses sobre lo pendiente y el resto de la cuota amortiza capital; resumido por años.
3. **Variable o mixta**: tras el periodo a tipo fijo (o inicial), el interés pasa a Euríbor + diferencial y la cuota se recalcula con lo
   que queda. El Euríbor parte del último dato oficial y se mantiene hasta el final (un escenario), con otros dos: un punto más y uno menos.
   El interés nunca es negativo (Ley 5/2019, art. 21.4).
4. **Adelantar dinero** (una vez o periódicamente): recalcula reduciendo el plazo o la cuota y muestra los intereses que te ahorras.
5. **Comparar**: el mismo cálculo para dos ofertas, cada una fija, variable o mixta, con el mismo Euríbor.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas: hipoteca y comparar | `src/app/pages/home.ts`, `src/app/pages/compare.ts` |
| Campos del tipo (fija, variable, mixta) y del Euríbor | `src/app/pages/condiciones.ts` |
| Cuota, cuadro, tipos variables, escenarios, aportaciones y resumen anual | `libs/calculators/src/lib/prestamo.ts` (`amortizar`, `tiposHipoteca`, `escenariosEuribor`, `efectoAportaciones`, `resumenAnual`) |
| Euríbor | `data/tipos-interes.json` (Eurostat, se actualiza cada semana) |
| Interés mínimo del tipo variable | `data/normativa/hipoteca-tipo-variable.json` |

## Datos y fuentes
Fórmula del préstamo de cuota constante; Euríbor a 12 meses de Eurostat (`irt_st_m`); límites del tipo variable de la Ley 5/2019, art. 21
(`docs/PARAMETROS-VERIFICADOS.md`). **Casos oficiales**: los tests de `prestamo.spec.ts` reproducen el simulador del Banco de España
(cuota, intereses, capital pendiente, mixta y amortización anticipada; `docs/fuentes/casos-oficiales/bde-prestamo.json`, rehechos con
`scripts/casos-oficiales/bde-prestamo.mjs`). Cada mes se redondea al céntimo, como el recibo y el simulador.

## Límites
- Sin comisiones, seguros ni gastos de formalización.
- El Euríbor futuro no se conoce: se supone constante desde la primera revisión, con escenarios de ±1 punto.

## Desarrollo
`npx nx serve mi-hipoteca` · `npx nx test mi-hipoteca` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
