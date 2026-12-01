# Mi Luz
> ¿Qué pago exactamente en mi factura de la luz?

Desglosa una factura eléctrica con los datos de tu recibo, compara dos tarifas con el mismo consumo y simula si te compensan las placas solares.

## Cómo funciona
1. **Factura**: energía (kWh × precio) + potencia (kW × precio × días) → impuesto eléctrico sobre esa suma (con su mínimo por kWh) →
   alquiler del contador y otros → IVA sobre todo lo anterior.
2. Los tipos de impuesto eléctrico e IVA salen por defecto de los parámetros vigentes; en «Afinar» se pueden copiar los de tu factura,
   porque en algunos periodos hay rebajas temporales. El resultado dice qué impuestos incluye.
3. **Comparar tarifas**: la misma factura con dos precios de energía y potencia, y el ahorro extrapolado a un año.
4. **Placas solares**: producción, energía autoconsumida y excedentes, ahorro anual y años para recuperar la inversión.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas: factura, comparar y placas | `src/app/pages/home.ts`, `compare.ts`, `placas.ts` |
| Valores de partida y paso del formulario al cálculo | `src/app/pages/tarifa.ts` |
| Factura, comparación y autoconsumo | `libs/calculators/src/lib/energia.ts` |
| Impuesto eléctrico e IVA | `libs/calculators/src/lib/params-2026.ts` (`IMPUESTO_ELECTRICIDAD`, `IVA_2026`) |

## Datos y fuentes
Los importes de tu factura y los supuestos que introduces. Impuesto Especial sobre la Electricidad (Ley 38/1992) e IVA de la electricidad
(AEAT), en `docs/PARAMETROS-VERIFICADOS.md`.

## Límites
- No consulta ofertas de comercializadoras.
- No elige el tipo de los impuestos por la fecha de la factura: si tu recibo dice otro, cópialo en «Afinar».
- Placas: sin degradación de paneles, cambios de precio ni subvenciones.

## Desarrollo
`npx nx serve mi-luz` · `npx nx test mi-luz` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
