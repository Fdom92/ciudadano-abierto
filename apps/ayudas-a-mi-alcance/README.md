# Ayudas a mi Alcance
> ¿Qué ayudas públicas podrían corresponderme?

Un cuestionario breve y, para cada ayuda, «podría corresponderte», «revisa los requisitos» o «no parece corresponderte», con los motivos
y una cuantía orientativa. Ayudas estatales: Ingreso Mínimo Vital, Complemento de Ayuda para la Infancia, nacimiento y cuidado de menor,
prestación contributiva por desempleo, subsidio por desempleo, pensión no contributiva de jubilación, bono social eléctrico y deducción por maternidad. Autonómicas, según dónde vives: la ayuda a la natalidad de la
Comunidad de Madrid y las deducciones del IRPF por nacimiento o adopción de Andalucía, Cataluña y la Comunitat Valenciana.

## Cómo funciona
1. El cuestionario recoge comunidad autónoma, edad, hogar, menores, ingresos, patrimonio, residencia, empleo y maternidad.
2. `evaluar` compara cada respuesta con los requisitos publicados de cada ayuda y explica qué cumple, qué falta y qué no se puede saber.
3. La cuantía orientativa sale de las cifras oficiales (por ejemplo, renta garantizada menos ingresos en el IMV).
4. Las ayudas autonómicas solo se muestran a quien vive en esa comunidad; si su comunidad aún no está revisada, se dice.

## Dónde está el código
| Qué | Dónde |
|-----|-------|
| Pantalla y cuestionario | `src/app/pages/home.ts` |
| Cuantías, requisitos y fuentes | `data/normativa/ingreso-minimo-vital.json`, `nacimiento-cuidado-menor.json`, `prestacion-desempleo.json`, `subsidio-desempleo.json`, `pension-no-contributiva.json`, `bono-social-electrico.json`, `smi.json`, `deduccion-maternidad.json`, `natalidad-comunidad-madrid.json`, `deduccion-nacimiento-andalucia.json`, `deduccion-nacimiento-valenciana.json`, `deduccion-nacimiento-cataluna.json` |
| Evaluación de cada ayuda | `src/app/pages/ayudas.ts` (con tests en `ayudas.spec.ts`) |

Para añadir una ayuda: sus cifras en un fichero de `data/normativa/` (leídas en la fuente y anotadas en
`docs/PARAMETROS-VERIFICADOS.md`), su lectura en `parametros.ts`, su caso en `evaluar` y sus pruebas. Si es autonómica, su fichero lleva
`ambito` con el identificador de la comunidad (los de `COMUNIDADES` en `ayudas.ts`) y se añade a `COMUNIDADES_REVISADAS`.

## Datos y fuentes
Páginas oficiales de la Seguridad Social, el SEPE y la Comunidad de Madrid; la Ley del IRPF (art. 81), la LGSS, el RD 897/2017 y las leyes
de tributos cedidos de Andalucía y la Comunitat Valenciana en el BOE, la Agència Tributària de Catalunya, con su fecha de lectura
(`docs/PARAMETROS-VERIFICADOS.md`).

## Límites
- Orientación, no resolución: el organismo comprueba muchos más requisitos.
- No calcula la duración ni los topes del paro, ni la base reguladora.
- Subsidios, bono social, pensiones no contributivas y ayudas de las demás comunidades: pendientes de verificar.

## Desarrollo
`npx nx serve ayudas-a-mi-alcance` · `npx nx test ayudas-a-mi-alcance` · sitio completo: `npm run build:pages`. Hoja de ruta: [`ROADMAP.md`](ROADMAP.md).
