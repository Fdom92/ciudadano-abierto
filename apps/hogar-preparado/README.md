# Hogar Preparado
> ¿Qué necesito si hay un apagón o una emergencia?

Reserva de agua para tu familia, lista del kit de emergencia con progreso y un plan familiar de contacto para imprimir.

## Cómo funciona
1. **Agua**: personas × días × litros por persona y día (mínimo de la fuente; por defecto, 3 días de autonomía).
2. **Kit**: lista de la fuente oficial; lo que marcas y la fecha de revisión se guardan **solo en tu navegador**.
3. **Plan familiar**: contactos y punto de encuentro, guardados en el navegador y listos para imprimir.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantallas: agua y kit, plan familiar | `src/app/pages/home.ts`, `src/app/pages/plan.ts` |
| Lista del kit y su fuente | `data/contenido/kit-emergencia.json` (leído en `@ca/data-access`) |
| Reserva de agua | `libs/calculators/src/lib/hogar.ts` y `data/normativa/agua-emergencia.json` |

## Datos y fuentes
Protecció Civil de la Generalitat de Catalunya (lista del kit y litros por persona) y objetivo de 72 horas de autosuficiencia de la UE
(`docs/PARAMETROS-VERIFICADOS.md`).

## Límites
- Fuente autonómica: Protección Civil estatal no publicaba una lista en las páginas consultadas.

## Desarrollo
`npx nx serve hogar-preparado` · `npx nx test hogar-preparado` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
