# Hogar Preparado
> ¿Qué necesito si hay un apagón o una emergencia?

Reserva de agua y comida para tu familia, lista del kit de emergencia con progreso y un plan familiar de contacto para imprimir.

## Cómo funciona
1. **Agua**: personas × días × litros por persona y día (mínimo de la fuente; por defecto, 3 días de autonomía).
   **Comida**: personas × días = días de comida que cubrir, con alimentos no perecederos que no necesiten cocinarse. Las fuentes oficiales no
   dan cantidades por persona, así que no se calculan gramos ni calorías.
2. **Kit**: lista de la fuente oficial; lo que marcas y la fecha de revisión se guardan **solo en tu navegador**.
3. **Plan familiar**: contactos y punto de encuentro, guardados en el navegador y listos para imprimir.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas: agua y kit, plan familiar | `src/app/pages/home.ts`, `src/app/pages/plan.ts` |
| Lista del kit y sus fuentes | `data/contenido/kit-emergencia.json` (leído en `@ca/data-access`) |
| Reserva de agua y comida | `libs/calculators/src/lib/hogar.ts` y `data/normativa/agua-emergencia.json` |

## Datos y fuentes
Protecció Civil de la Generalitat de Catalunya (lista del kit y litros por persona), kit básico de 72 horas de Protección Civil estatal
(Plan Familiar de Emergencias) y objetivo de 72 horas de autosuficiencia de la UE
(`docs/PARAMETROS-VERIFICADOS.md`).

## Límites
- Sin cantidades de comida: ninguna de las fuentes oficiales consultadas las da.

## Desarrollo
`npx nx serve hogar-preparado` · `npx nx test hogar-preparado` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
