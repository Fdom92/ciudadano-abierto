# Mi Luz
> ¿Qué pago exactamente en mi factura de la luz?

Desglosa una factura eléctrica con los datos de tu recibo, compara dos tarifas con el mismo consumo, simula si te compensan las placas solares
y calcula la batería para mantener lo imprescindible durante un corte.

## Cómo funciona
1. **Factura**: energía (kWh × precio) + potencia (kW × precio × días) → impuesto eléctrico sobre esa suma (con su mínimo por kWh) →
   alquiler del contador y otros → IVA sobre todo lo anterior.
2. Los tipos de impuesto eléctrico e IVA salen por defecto de los parámetros vigentes; en «Afinar» se pueden copiar los de tu factura,
   porque en algunos periodos hay rebajas temporales. El resultado dice qué impuestos incluye.
3. **Comparar tarifas**: la misma factura con dos precios de energía y potencia, y el ahorro extrapolado a un año.
4. **Placas solares**: producción, energía autoconsumida y excedentes, ahorro anual y años para recuperar la inversión. Con la superficie útil
   del tejado y la ficha de la placa (superficie y potencia), cuántas placas caben y qué potencia suman.
5. **Batería**: vatios de lo imprescindible × horas = energía; dividida entre la descarga útil de la batería, la capacidad mínima. El
   inversor debe dar esos vatios en modo respaldo.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas: factura, comparar, placas y batería | `src/app/pages/home.ts`, `compare.ts`, `placas.ts`, `bateria.ts` |
| Valores de partida y paso del formulario al cálculo | `src/app/pages/tarifa.ts` |
| Factura, comparación, autoconsumo, placas que caben y batería | `libs/calculators/src/lib/energia.ts` |
| Impuesto eléctrico (con sus rebajas) e IVA | `data/normativa/impuesto-electricidad.json` e `iva.json` |

## Datos y fuentes
Los importes de tu factura y los supuestos que introduces. Impuesto Especial sobre la Electricidad (Ley 38/1992) e IVA de la electricidad
(AEAT), en `docs/PARAMETROS-VERIFICADOS.md`.

## Límites
- No consulta ofertas de comercializadoras.
- No elige el tipo de los impuestos por la fecha de la factura: si tu recibo dice otro, cópialo en «Afinar».
- Placas: sin degradación de paneles, cambios de precio ni subvenciones; las que caben, solo por superficie (sin la forma del tejado).
- Batería: sin pérdidas del inversor, picos de arranque ni la producción de las placas durante el corte.

## Desarrollo
`npx nx serve mi-luz` · `npx nx test mi-luz` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
