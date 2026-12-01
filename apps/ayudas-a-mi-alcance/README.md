# Ayudas a mi Alcance
> ¿Qué ayudas públicas podrían corresponderme?

Un cuestionario breve y, para cada ayuda, «podría corresponderte», «revisa los requisitos» o «no parece corresponderte», con los motivos
y una cuantía orientativa. Ayudas: Ingreso Mínimo Vital, Complemento de Ayuda para la Infancia, nacimiento y cuidado de menor, y
prestación contributiva por desempleo.

## Cómo funciona
1. El cuestionario recoge edad, hogar, menores, ingresos, patrimonio, residencia, empleo y nacimiento.
2. `evaluar` compara cada respuesta con los requisitos publicados de cada ayuda y explica qué cumple, qué falta y qué no se puede saber.
3. La cuantía orientativa sale de las cifras oficiales (por ejemplo, renta garantizada menos ingresos en el IMV).

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantalla y cuestionario | `src/app/pages/home.ts` |
| Cuantías, requisitos y fuentes | `data/normativa/ingreso-minimo-vital.json`, `nacimiento-cuidado-menor.json`, `prestacion-desempleo.json` |
| Evaluación de cada ayuda | `src/app/pages/ayudas.ts` (con tests en `ayudas.spec.ts`) |

Para añadir una ayuda: sus cifras en un fichero de `data/normativa/` (leídas en la fuente y anotadas en
`docs/PARAMETROS-VERIFICADOS.md`), su lectura en `parametros.ts`, su caso en `evaluar` y sus pruebas.

## Datos y fuentes
Páginas oficiales de la Seguridad Social y del SEPE, con su fecha de lectura (`docs/PARAMETROS-VERIFICADOS.md`).

## Límites
- Orientación, no resolución: el organismo comprueba muchos más requisitos.
- No calcula la duración ni los topes del paro, ni la base reguladora.
- Subsidios, bono social y pensiones no contributivas: pendientes de verificar.

## Desarrollo
`npx nx serve ayudas-a-mi-alcance` · `npx nx test ayudas-a-mi-alcance` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
