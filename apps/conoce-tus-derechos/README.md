# Conoce tus Derechos
> ¿Qué dice la ley sobre mi trabajo, mi alquiler y mis compras?

Respuestas cortas con el artículo exacto de la ley: permisos, nacimiento y lactancia, jornada, vacaciones y horas extra, despido, alquiler
de vivienda (duración, subidas, fianza, salida) y compras (devoluciones y garantía), con un buscador por necesidad.

## Cómo funciona
1. Cada derecho es una ficha con el tema, la pregunta, la respuesta, la norma y el artículo, el enlace al BOE y las palabras con las que se busca.
2. Las fichas se agrupan por temas y el buscador las encuentra por palabras clave, tolerando erratas.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantalla | `src/app/pages/home.ts` |
| Fichas de derechos | `data/contenido/derechos.json` (leído en `@ca/data-access`; tests en `src/app/pages/derechos.spec.ts`) |
| Buscador | `libs/search` (`searchItems`) |

Para añadir un derecho: léelo en el texto consolidado del BOE, anótalo en `docs/PARAMETROS-VERIFICADOS.md` y añade su ficha a `data/contenido/derechos.json`.

## Datos y fuentes
Textos consolidados del BOE: Estatuto de los Trabajadores, Ley de Arrendamientos Urbanos y Ley General para la Defensa de los
Consumidores y Usuarios, con su fecha de lectura.

## Límites
- Información general, no asesoramiento jurídico.

## Desarrollo
`npx nx serve conoce-tus-derechos` · `npx nx test conoce-tus-derechos` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
