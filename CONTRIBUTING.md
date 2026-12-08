# Cómo contribuir

Gracias por ayudar. Ciudadano Abierto es información pública: la exactitud importa más que la velocidad.

## Reglas
- **Todo en español**, interfaz y contenido.
- **No inventar datos, URLs ni requisitos legales.** Las cifras normativas solo se usan si están en `docs/PARAMETROS-VERIFICADOS.md`,
  con fuente y fecha. Un dato sin fuente oficial no se publica.
- **Neutralidad**: sin orientar el voto, sin recomendar productos, sin atribuir automáticamente cambios al gobierno de turno.
- **Privacidad**: nada de analítica, cookies de seguimiento ni envío de datos personales.

## Decisiones del proyecto
- **Una herramienta, una pregunta.** Si algo nuevo responde a una pregunta que ya cubre otra herramienta, va dentro de ella
  (una pestaña o una calculadora más), no como herramienta aparte. Calculadoras nuevas, solo si responden a una necesidad real.
- **Mismo marco para todas**: tus datos y la respuesta; «Afinar» para tu caso; «Cómo lo calculamos» con método y fuentes.
- **Solo contenido verificado**: ayudas, derechos y trámites se publican cuando están leídos en la fuente oficial; lo que no, se queda
  fuera y se dice.
- **Gráficas con datos reales**: un tipo de gráfica nuevo se construye cuando hay una serie oficial que lo use, nunca con datos de ejemplo.
- **Sin servidores ni costes**: todo estático, sin APIs de pago ni cuentas.

## Cuándo está terminada una herramienta (o un cambio)
- Tests de los cálculos, con casos límite y, si es posible, contrastados con un simulador o una fuente oficial.
- Entradas validadas; si faltan datos para calcular, no se muestra un resultado (se explica qué falta).
- Se usa con teclado, en móvil y escritorio, en tema claro y oscuro; sin botones que no hagan nada.
- Fuentes y limitaciones visibles en «Cómo lo calculamos».
- README y ROADMAP de la app al día.

## Preparar el entorno
Node 22 (versión en `.nvmrc`; con nvm, `nvm use`) y Python 3.12 para los scripts de `scripts/data/`.
```bash
npm ci
npx nx serve observatorio-espana     # o cualquier otra app de apps/
```

## Antes de abrir una pull request
```bash
npm run format                                           # formato (Prettier, 160 columnas)
npx nx run-many -t test build lint typecheck             # tests, compilación y lint de todo
python -m unittest discover -s scripts/data -p 'test_*.py'
```
Commits pequeños: el repositorio debe compilar después de cada uno.

## Convenciones de código
- **Dónde va cada cosa**: la lógica (cálculos, transformaciones, búsqueda) va en `libs/` con tests; las apps solo componen la interfaz.
  Las apps no dependen entre sí, y las librerías nunca dependen de las apps (lo comprueba ESLint).
- **Nombres**: el dominio, en español (`calcularNomina`, `ultimoValor`, `pilares`); la API de Angular y los términos técnicos, en inglés
  (`computed`, `input`, `ChangeDetectionStrategy`).
- **Componentes**: independientes, `OnPush`, estado con señales (`signal`, `computed`, `resource`, `input`, `model`).
  Plantillas de más de unas 60 líneas, en un fichero `.html` aparte.
- **Datos**: todo dato (serie, cifra de la ley, ficha) vive en `data/` con su fuente y fecha, nunca escrito en una app. Las apps lo
  reciben de una librería (`@ca/calculators`, `@ca/data-access`, `@ca/observatorio`); el lint impide que lean `data/` directamente.
- **Estilo visual**: usa los componentes y las clases de `@ca/ui` (`docs/DESIGN-SYSTEM.md`); evita estilos sueltos.
- **Comentarios**: explican qué hace una función y por qué (la regla, su fuente), en términos generales. La historia de un cambio
  («antes daba X, ahora Y») va en el mensaje del commit, no en el código. Los casos concretos con cifras van en los tests.
- **Documentación**: cada app y cada librería tiene un README con la misma estructura (qué hace, cómo funciona, dónde está el código,
  datos y fuentes, límites). Si cambias cómo funciona algo, actualiza su README en el mismo commit.

## Mapa rápido
| Quiero cambiar… | Está en |
|-----------------|---------|
| Una cifra de la ley (tipo, tramo, cuantía, plazo) | `data/normativa/` (un fichero por tema; ver `data/README.md`) |
| Una serie de datos, una ficha de contenido o una cifra editorial | `data/` (series), `data/contenido/`, `data/cifras-editoriales.json` |
| Una fórmula (nómina, IRPF, hipoteca, inflación, luz…) | `libs/calculators/src/lib/` (lee la normativa en `parametros.ts`) |
| Un análisis del Observatorio o su pilar | `libs/observatorio/src/lib/analisis/` y `libs/observatorio/src/lib/pilares.ts` |
| El nombre, la frase o las palabras de búsqueda de una herramienta | `libs/search/src/lib/catalog.ts` |
| El icono de una herramienta o el logo | `libs/ui/src/lib/iconos.ts` |
| Campos, marco de herramienta, cabecera, gráficas, colores | `libs/ui/src/lib/` y `libs/ui/src/styles/theme.css` |
| La pantalla de una herramienta | `apps/<app>/src/app/pages/` |
| Lo que ve un asistente por MCP | `apps/mcp/src/herramientas.ts` (lógica) y `main.ts` (registro) |
| La publicación, los manifiestos y la vista previa al compartir | `scripts/build-pages.mjs` y `scripts/og/` |

## Recetas
### Añadir un análisis al Observatorio
1. Copia un análisis parecido de `libs/observatorio/src/lib/analisis/` (por ejemplo, `vivienda-renta.ts`) a `<id>.ts` y rellena la pregunta,
   la descripción, el método, las limitaciones, las fuentes, las palabras de búsqueda (`keywords`, como lo escribiría la gente:
   «cuánto cobro de verdad») y la función `compute` (usa `comun.ts` y las transformaciones de `@ca/analysis`).
2. Añádelo a la lista de `analisis/index.ts` y a su pilar en `pilares.ts`.
3. `npx nx test observatorio`: los tests lo calculan con los datos reales y comprueban las reglas (`validateDefinition` rechaza análisis sin
   fuentes, sin limitaciones o con lenguaje causal). Si falta una serie oficial, publícalo como `pendiente` indicando la dependencia.
4. El buscador del Observatorio y el servidor MCP lo encuentran solos por su pregunta y sus palabras de búsqueda.

### Actualizar una cifra de la ley (o añadir un año nuevo)
1. Léela en la fuente oficial y anótala en `docs/PARAMETROS-VERIFICADOS.md`.
2. En su fichero de `data/normativa/`, añade un periodo al final (año nuevo) o cambia el valor (corrección), con su `fuente` y fecha.
   Formato: `data/README.md`.
3. `npx nx test calculators`: valida el fichero y recalcula los casos de prueba. Las herramientas usan el último periodo sin tocar código.

### Rehacer los casos oficiales
Los tests de Mi Hipoteca y Mi Luz reproducen simuladores oficiales (Banco de España y CNMC); los de cotizaciones y RETA están calculados
a mano desde la Orden de cotización, porque no hay simulador público.
1. `node scripts/casos-oficiales/bde-prestamo.mjs` o `node scripts/casos-oficiales/cnmc-factura.mjs` (con proxy, en Node 22:
   `NODE_USE_ENV_PROXY=1`). Guardan lo consultado, con la fecha, en `docs/fuentes/casos-oficiales/`.
2. Los de la CNMC los lee el test directamente; los del Banco de España se copian a `prestamo.spec.ts`, con la fecha en el `describe`.
3. Si un caso no cuadra, se decide releyendo la norma si el error está en el código o en la cuenta, y se anota el porqué en el test
   (nunca se afloja la tolerancia sin explicarlo).
4. Los casos a mano llevan en su nombre la norma y el artículo de donde salen; si cambia la Orden, se rehacen con las cifras nuevas.

### Añadir o actualizar una serie de datos
1. Si la fuente tiene API, amplía el script de `scripts/data/` correspondiente (con su prueba sin red en `test_*.py`).
2. Cada serie debe llevar `sourceUrl`, `sourceLabel`, `unit`, `note` y `updated`. No rellenes huecos.
3. La página «Estado de los datos» del Observatorio y la herramienta MCP `estado_datos` mostrarán su frescura automáticamente.

### Añadir una calculadora a una herramienta existente
1. La fórmula, en `libs/calculators` con tests de casos límite; las cifras legales, en `data/normativa/` con su fuente y estado
   (y en `docs/PARAMETROS-VERIFICADOS.md`).
2. La interfaz, en `apps/<app>/src/app/pages/`, dentro de `<ca-tool>` (pregunta, campos, resultado, «Afinar» y «Cómo lo calculamos»)
   con `ca-number`, `ca-select`, `ca-stat` y las gráficas de `@ca/ui`. `ca-number` ya actualiza el resultado mientras se escribe.
3. Actualiza el `README.md` y el `ROADMAP.md` de la app.

### Añadir una herramienta nueva
Antes de empezar, comprueba que responde a **una pregunta que ninguna otra herramienta responde ya**; si es parte de otra, va como
pestaña o calculadora de esa (receta anterior).
1. Crea el esqueleto con un comando:
   ```bash
   npm run nueva-herramienta -- mi-pension --nombre "Mi Pensión" --necesidad dinero --pregunta "¿Cuánto cobraré de pensión?"
   ```
   (`--necesidad`: `dinero`, `casa`, `vida` o `pais`; opcionales `--frase "…"` y `--palabras "a, b"`.) Crea `apps/<id>` con la cabecera
   común, una pantalla con el marco `ca-tool` y su test, README y ROADMAP; y la registra en el catálogo (estado «en construcción»),
   con un icono provisional, sus textos para compartir y una imagen provisional. Compila y se publica desde el primer momento.
2. El cálculo, en `libs/` con sus tests; los datos y cifras legales, en `data/` con su fuente (`data/README.md`). La pantalla solo
   recoge los datos y presenta la respuesta. Si lee series de `data/`, añádelas a `DATOS_APP` en `scripts/build-pages.mjs`.
3. Dibuja su icono en `libs/ui/src/lib/iconos.ts` (trazos de 24 × 24, sin relleno), completa lo que incluye en `scripts/og/textos.json`
   y genera su imagen al compartir: `node scripts/og/generar-og.mjs` (`docs/DEPLOYMENT.md`, «Vista previa al compartir»).
4. Completa su `README.md` y su `ROADMAP.md`, y añádela a la tabla del `README.md` raíz.
5. `npm run build:pages && npm run serve:pages` y revísala en móvil y escritorio, en tema claro y oscuro. Cuando esté lista, cambia su
   estado a `disponible` en `libs/search/src/lib/catalog.ts`.

### Añadir una herramienta al servidor MCP
Escribe la función en `apps/mcp/src/herramientas.ts` con su prueba en `herramientas.spec.ts` y regístrala en `main.ts` con su esquema
de entrada. Cada respuesta indica la clase de dato, las fuentes y los avisos (`apps/mcp/README.md`).
