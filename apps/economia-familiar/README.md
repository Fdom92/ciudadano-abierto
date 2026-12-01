# Economía Familiar
> ¿Llego a fin de mes? ¿Cuánto puedo ahorrar?

Registro sencillo de ingresos y gastos de casa, con el balance de cada mes, el gasto por categoría y un objetivo de ahorro.

## Cómo funciona
1. Cada movimiento (fecha, tipo, categoría, importe) se guarda **solo en tu navegador**.
2. Agrupa los movimientos por mes para el balance y la tasa de ahorro, y por categoría para ver a dónde va el dinero.
3. Con el objetivo y lo que ahorras al mes, estima cuánto te falta y en cuántos meses llegas.
4. La pestaña «Mis datos» exporta, importa (copia JSON) y borra lo guardado.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas: «Mis cuentas» y «Mis datos» | `src/app/pages/home.ts`, `src/app/pages/data.ts` |
| Qué se guarda y con qué claves | `src/app/pages/store.ts` |
| Balance, categorías y objetivo | `libs/calculators/src/lib/presupuesto.ts` |
| Guardar, exportar e importar | `libs/storage` |

## Datos y fuentes
Solo los que introduces. No hay parámetros legales.

## Límites
- Sin sincronización entre dispositivos: para llevar los datos a otro, exporta e importa la copia.

## Desarrollo
`npx nx serve economia-familiar` · `npx nx test economia-familiar` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
