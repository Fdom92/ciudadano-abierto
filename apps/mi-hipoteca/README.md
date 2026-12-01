# Mi Hipoteca
> ¿Cuánto me costará la hipoteca?

Cuota, intereses y total de un préstamo, su cuadro de amortización, el efecto de adelantar dinero y la comparación de dos ofertas.

## Cómo funciona
1. **Cuota constante (sistema francés)**: cuota = capital × i / (1 − (1 + i)^−n), con i el tipo mensual y n el número de cuotas.
2. **Cuadro de amortización**: mes a mes, intereses sobre lo pendiente y el resto de la cuota amortiza capital; resumido por años.
3. **Adelantar dinero** (una vez o periódicamente): recalcula reduciendo el plazo o la cuota y muestra los intereses que te ahorras.
4. **Comparar**: el mismo cálculo para dos ofertas.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas: hipoteca y comparar | `src/app/pages/home.ts`, `src/app/pages/compare.ts` |
| Cuota, cuadro, aportaciones y resumen anual | `libs/calculators/src/lib/prestamo.ts` (`amortizar`, `efectoAportaciones`, `resumenAnual`) |

## Datos y fuentes
Fórmula del préstamo de cuota constante. No usa parámetros legales.

## Límites
- Tipo fijo; sin comisiones, seguros ni gastos de formalización.

## Desarrollo
`npx nx serve mi-hipoteca` · `npx nx test mi-hipoteca` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
