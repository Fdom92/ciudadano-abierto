# Ciudadano Abierto (portal)
> ¿Qué necesitas resolver?

Página de entrada: presenta el proyecto, busca la herramienta adecuada escribiendo la necesidad en lenguaje natural y muestra el catálogo
por necesidades (Mi dinero, Mi casa, Mi vida, Mi país).

## Cómo funciona
1. El catálogo (nombre, necesidad, frase y palabras de búsqueda de cada herramienta) vive en `@ca/search`.
2. El buscador compara lo que escribes con esas palabras, tolerando erratas y tildes.
3. «Acerca» explica el proyecto, la privacidad y los principios, y permite borrar todo lo guardado en el navegador.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Portada, buscador y catálogo | `src/app/pages/home.ts` |
| Acerca y borrado de datos | `src/app/pages/about.ts` |
| Catálogo y buscador | `libs/search/src/lib/catalog.ts`, `search.ts` |
| Iconos | `libs/ui/src/lib/iconos.ts` |

## Datos y fuentes
El catálogo del propio proyecto.

## Desarrollo
`npx nx serve portal` · `npx nx test portal` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
