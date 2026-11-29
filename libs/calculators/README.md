# @ca/calculators

Cálculos puros (sin Angular ni red) que usan las herramientas de Ciudadano Abierto. Todo importe se redondea a céntimos solo
al presentar los resultados; los cálculos intermedios conservan la precisión completa.

| Módulo | Uso | Parámetros |
|--------|-----|------------|
| `params-2026` | Cifras normativas 2026 con fuente y estado (`fuente-leida` o `pendiente-recomprobar`) | `docs/PARAMETROS-VERIFICADOS.md` |
| `irpf-retencion` | Tipo e importe de la retención del IRPF sobre el trabajo | Algoritmo AEAT 2026 (desde el 10/09) |
| `nomina` | Bruto → neto, 12 o 14 pagas, desglose y comparación de dos salarios | Cotización 2026 + retención |
| `prestamo` | Cuota, cuadro de amortización, amortización anticipada (plazo o cuota), endeudamiento | — |
| `ahorro` | Interés compuesto, escenarios, jubilación, fondo de emergencia | Supuestos del usuario |
| `inflacion` | Inflación acumulada, equivalencia y pérdida de poder adquisitivo desde una serie anual | Series del Observatorio |
| `hogar` | Reserva de agua de emergencia | 1,5 l por persona y día; 72 h |
| `presupuesto` | Balance mensual, gasto por categoría, objetivos de ahorro | — |
| `energia` | Coste de consumo, autoconsumo fotovoltaico, factura eléctrica, comparación, IVA eléctrico 2026 | IVA 2026 |
| `autonomo` | Tramo y cuota del RETA, IVA, provisión de IRPF, neto, tarifa por hora, salario equivalente | RETA 2026, IVA 2026 |

## Límites conocidos
- La retención no es la cuota final del IRPF. No se modelan regularizaciones, rendimientos irregulares, pensión compensatoria ni anualidades.
- Nómina: retribución fija, sin horas extra ni conceptos exentos; las pagas extra se prorratean en la base de cotización.
- Autónomo: sin tarifa plana, bonificaciones ni gastos de difícil justificación (no verificados); la provisión de IRPF es un supuesto.
- Factura: el impuesto eléctrico y otros conceptos los introduce la persona usuaria, porque su tipo no está verificado.
- Las cotizaciones 2026 y el RETA están marcados `pendiente-recomprobar`: hay que confirmarlos en el BOE antes de publicar.

## Tests

`npx nx test calculators`
