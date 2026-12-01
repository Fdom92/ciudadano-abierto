# Ahorrar con cabeza
> ¿Cuánto debería ahorrar y cuánto me cuesta una deuda?

Cuatro calculadoras: fondo de emergencia, ahorro para la jubilación, coste de una deuda y un ejemplo educativo de interés compuesto.

## Cómo funciona
- **Fondo de emergencia**: meses de gastos imprescindibles que quieres cubrir, lo que ya tienes y lo que ahorras al mes → cuánto falta y cuándo llegas.
- **Jubilación**: aportaciones mensuales con interés compuesto hasta la edad de jubilación, con tres rentabilidades supuestas, en euros de hoy.
  Enlaza al simulador oficial de pensión de la Seguridad Social.
- **Deudas**: cuota, intereses y total de un préstamo (sistema francés) y qué parte de tus ingresos se lleva.
- **Interés compuesto**: cómo crece un ahorro periódico con dos rentabilidades distintas.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas | `src/app/pages/emergency.ts`, `jubilacion.ts`, `debt.ts`, `home.ts` (interés compuesto) |
| Ahorro, escenarios, jubilación y fondo de emergencia | `libs/calculators/src/lib/ahorro.ts` |
| Préstamos y endeudamiento | `libs/calculators/src/lib/prestamo.ts` |

## Datos y fuentes
Fórmulas financieras estándar y los supuestos que introduces. No usa parámetros legales.

## Límites
- Ninguna rentabilidad futura está garantizada; no recomienda productos financieros.
- No calcula la pensión pública.

## Desarrollo
`npx nx serve ahorrar-con-cabeza` · `npx nx test ahorrar-con-cabeza` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
