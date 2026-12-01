# Mi Poder Adquisitivo
> ¿Cuánto vale hoy mi dinero de entonces?

Calcula la inflación acumulada entre dos años, cuánto necesitarías hoy para comprar lo mismo que con un importe de entonces y si un
sueldo ha subido más o menos que los precios.

## Cómo funciona
1. Carga la serie de inflación media anual de España de `data/historico.json`.
2. **Encadena las tasas anuales** de los años del intervalo: factor = (1 + tasa₁) × (1 + tasa₂) × … Compara precios medios de cada año,
   no de un mes concreto.
3. Con ese factor obtiene la inflación acumulada, el importe equivalente y, si das el importe final, la variación real.

Como Eurostat publica las tasas con un decimal, el resultado puede diferir en alguna centésima del que sale dividiendo directamente sus índices.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantalla | `src/app/pages/home.ts` |
| Cálculo | `libs/calculators/src/lib/inflacion.ts` (`factorPrecios`, `poderAdquisitivo`) |
| Carga de la serie | `libs/data-access` (`fetchDataset`, `serieComoMapa`) |

## Datos y fuentes
Eurostat, índice armonizado de precios de consumo (`prc_hicp_aind`, cesta completa, media anual), serie `inflacion-armonizada`.
Se actualiza con `scripts/data/` (ver `docs/DATA-SOURCES.md`).

## Límites
- Media de toda la cesta: la inflación de cada hogar depende de en qué gasta.
- No rellena años sin dato.

## Desarrollo
`npx nx serve mi-poder-adquisitivo` · `npx nx test mi-poder-adquisitivo` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
