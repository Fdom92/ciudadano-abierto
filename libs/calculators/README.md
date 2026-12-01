# @ca/calculators

Fórmulas puras (sin Angular ni red) que usan las herramientas y el servidor MCP, y las cifras legales que necesitan.
Los cálculos intermedios conservan toda la precisión; los importes se redondean a céntimos al devolver el resultado.

## Módulos
| Módulo | Qué calcula | Lo usa |
|--------|-------------|--------|
| `params-2026.ts` | Cifras legales del año, cada una con su fuente, estado y fecha de consulta | todos |
| `irpf-retencion.ts` | Tipo e importe de la retención del IRPF sobre el trabajo (algoritmo de la AEAT) | Mi Nómina |
| `nomina.ts` | Bruto → neto en 12 o 14 pagas, desglose y comparación de dos salarios | Mi Nómina, Mi Autónomo |
| `prestamo.ts` | Cuota, cuadro de amortización, amortización anticipada, endeudamiento | Mi Hipoteca, Ahorrar con cabeza |
| `ahorro.ts` | Interés compuesto, escenarios, jubilación, fondo de emergencia | Ahorrar con cabeza |
| `inflacion.ts` | Inflación acumulada y poder adquisitivo a partir de una serie anual | Mi Poder Adquisitivo |
| `presupuesto.ts` | Balance mensual, gasto por categoría, objetivos de ahorro | Economía Familiar |
| `energia.ts` | Factura eléctrica, comparación de tarifas, autoconsumo, IVA de la electricidad | Mi Luz |
| `autonomo.ts` | Tramo y cuota del RETA, IVA, reserva de IRPF, neto, tarifa por hora, salario equivalente | Mi Autónomo |
| `hogar.ts` | Reserva de agua de emergencia | Hogar Preparado |

## Cómo añadir o cambiar una cifra legal
1. Léela en la fuente oficial y anótala en `docs/PARAMETROS-VERIFICADOS.md` (qué dice, dónde y cuándo se leyó).
2. Añádela a `params-2026.ts` con su objeto `fuente` (`titulo`, `url`, `estado`, `consultado`).
3. Úsala desde el módulo correspondiente, nunca escrita a mano en una app.
4. Añade un test con un caso real, contrastado con la fuente si es posible (por ejemplo, con un simulador oficial).

## Límites conocidos
- La retención no es la cuota final del IRPF; no se modelan regularizaciones, rendimientos irregulares ni anualidades.
- Nómina: retribución fija, sin horas extra ni conceptos exentos.
- Autónomo: sin tarifa plana (cuantía del año no publicada) ni bonificaciones; la reserva de IRPF es un supuesto.

## Tests
`npx nx test calculators`
