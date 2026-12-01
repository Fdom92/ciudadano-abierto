# Observatorio Municipal
> ¿Cómo está mi municipio?

Ficha de cualquier municipio con población, paro registrado, renta neta media y deuda del ayuntamiento, comparadas con su provincia y con España.

## Cómo funciona
1. Carga los ficheros municipales de `data/` y busca el municipio por nombre, sin importar tildes ni mayúsculas.
2. La ficha muestra la última cifra de cada serie y su evolución.
3. La renta y la deuda por habitante se comparan con la media de la provincia y de España del mismo año (cálculo propio).
4. Cada ficha tiene un enlace para compartir (`#/?m=MU-código INE`).

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantalla | `src/app/pages/home.ts` |
| Estructura de los ficheros, búsqueda y comparaciones | `src/app/pages/municipios.ts` (con tests en `municipios.spec.ts`) |
| Carga de los ficheros | `libs/data-access` |

## Datos y fuentes
INE (población anual y Atlas de distribución de renta de los hogares), SEPE (paro registrado por municipios) y Hacienda (deuda viva de los ayuntamientos),
en `data/territorios.json`, `paro-municipal.json`, `renta-municipal.json` y `deuda-municipal.json` (ver `docs/DATA-SOURCES.md`).

## Límites
- Paro registrado, no tasa de paro de la EPA; los recuentos menores de 5 aparecen ocultos.
- Solo deuda financiera del ayuntamiento.

## Desarrollo
`npx nx serve observatorio-municipal` · `npx nx test observatorio-municipal` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
