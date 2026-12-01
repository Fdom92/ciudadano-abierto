# Trámites Fácil
> ¿Cómo hago este trámite?

Guías paso a paso de trámites habituales (renovar el DNI, Cl@ve, vida laboral, certificado digital), cada una con su dirección propia
(`#/renovar-dni`, `#/clave`…) y un buscador por necesidad.

## Cómo funciona
Cada trámite es una ficha con qué es, quién puede hacerlo, qué necesitas, los pasos, qué tener en cuenta y los enlaces oficiales.
La portada las lista y busca; cada guía se abre en su dirección.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Portada y buscador, guía | `src/app/pages/home.ts`, `src/app/pages/guia.ts` |
| Contenido de las guías | `data/contenido/tramites.json` (leído en `@ca/data-access`; tests en `src/app/pages/tramites.spec.ts`) |

Para añadir un trámite: léelo en la sede oficial, anótalo en `docs/PARAMETROS-VERIFICADOS.md` y añade su ficha a `data/contenido/tramites.json`.

## Datos y fuentes
Sedes oficiales (DNI electrónico, Cl@ve, Seguridad Social y FNMT), con su fecha de lectura.

## Límites
- No se afirma nada que no diga la fuente (por ejemplo, precios que la sede no publica).
- Empadronamiento, tarjeta sanitaria y certificados administrativos: pendientes de verificar.

## Desarrollo
`npx nx serve tramites-facil` · `npx nx test tramites-facil` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
