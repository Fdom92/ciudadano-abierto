# Mi Autónomo
> ¿Cuánto me queda de verdad como autónomo?

A partir de lo que facturas y gastas al mes, separa el IVA (que no es tuyo), la cuota de autónomos y una reserva para el IRPF, y calcula
lo que te queda, la tarifa por hora necesaria y el salario por cuenta ajena equivalente.

## Cómo funciona
1. **Rendimiento**: facturación menos gastos de la actividad, sin IVA y sin la propia cuota.
2. **Tramo de cotización**: al rendimiento se le resta la deducción por gastos genéricos que fija la ley (7 %, o 3 % para socios y
   administradores con control de una sociedad) y se busca su tramo en las tablas de la Orden de cotización del año: la tabla reducida
   (tramos 1 a 3) y la general (tramos 1 a 12).
3. **Cuota**: base mínima del tramo por el tipo total del RETA. Los societarios no pueden cotizar por debajo de la base mínima del grupo 7
   del Régimen General.
4. **Lo que te queda**: rendimiento real menos la cuota y menos la reserva de IRPF que elijas.
5. **Tarifa por hora** y **salario equivalente**: buscan la facturación, o el bruto en Mi Nómina, que dan el mismo neto.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantalla | `src/app/pages/home.ts` |
| Tramo, cuota, neto, tarifa y salario equivalente | `libs/calculators/src/lib/autonomo.ts` |
| Tablas del RETA, deducción por gastos genéricos, IVA y retención | `data/normativa/` (`reta`, `reta-gastos-genericos`, `tarifa-plana-autonomos`, `iva`, `retencion-profesional`) |

## Datos y fuentes
Orden de cotización del año (tramos y tipos), Ley General de la Seguridad Social (art. 308: deducción y base mínima de societarios), AEAT
(IVA y retención profesional). Todo en `docs/PARAMETROS-VERIFICADOS.md`. **Casos calculados a mano** desde la Orden PJC/297/2026
(no hay simulador público del RETA): los límites de cada tabla y tramo, con la cuota al 31,50 % (`hogar-energia-autonomo.spec.ts`).

## Límites
- Explica la tarifa plana de inicio, pero no la aplica al cálculo: su cuantía para el año no está publicada en el BOE.
- Sin bonificaciones ni gastos de difícil justificación del IRPF.
- La reserva de IRPF es el porcentaje que eliges, no el impuesto final.

## Desarrollo
`npx nx serve mi-autonomo` · `npx nx test mi-autonomo` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
