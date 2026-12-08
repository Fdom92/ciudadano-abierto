# Mi Luz
> ¿Qué pago exactamente en mi factura de la luz?

Desglosa una factura eléctrica con los datos de tu recibo, compara dos tarifas con el mismo consumo, simula si te compensan las placas solares
y calcula la batería para mantener lo imprescindible durante un corte.

## Cómo funciona
1. **Factura**: energía (kWh × precio) + potencia (kW × precio × días) → impuesto eléctrico sobre esa suma (con su mínimo por kWh) →
   alquiler del contador y otros → IVA sobre todo lo anterior.
2. El impuesto eléctrico y el IVA salen de **la fecha de la factura** (manda la fecha en que el precio es exigible), la potencia y, si
   cambia algo, el bono social de vulnerable severo, con el porqué de cada tipo. En «Afinar» se pueden escribir los de tu factura
   (Canarias, Ceuta, Melilla…); si la fecha no tiene datos, se piden y se avisa. Cada línea se redondea al céntimo, como en el recibo.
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
| Impuesto eléctrico (con sus rebajas) e IVA | `data/normativa/impuesto-electricidad.json` e `iva.json`; tipos de una fecha: `tiposElectricidad` en `energia.ts` |

## Datos y fuentes
Los importes de tu factura y los supuestos que introduces. Impuesto Especial sobre la Electricidad (Ley 38/1992) e IVA de la electricidad
(Ley 37/1992 y Reales Decretos-leyes 7, 10, 18 y 25 de 2026), con las condiciones del IPC resueltas con el INE, en
`docs/PARAMETROS-VERIFICADOS.md`. **Casos oficiales**: los tests reproducen al céntimo siete facturas del simulador de la CNMC
(`docs/fuentes/casos-oficiales/cnmc-factura.json`, rehechas con `scripts/casos-oficiales/cnmc-factura.mjs`).

## Límites
- No consulta ofertas de comercializadoras.
- Solo tiene los tipos de impuestos de 2026; para otras fechas pide los de tu factura.
- Un solo precio de energía: sin periodos horarios.
- Placas: sin degradación de paneles, cambios de precio ni subvenciones; las que caben, solo por superficie (sin la forma del tejado).
- Batería: sin pérdidas del inversor, picos de arranque ni la producción de las placas durante el corte.

## Desarrollo
`npx nx serve mi-luz` · `npx nx test mi-luz` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
