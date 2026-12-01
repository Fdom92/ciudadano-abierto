# Ciudadano Abierto

Herramientas públicas, gratuitas y de código abierto para que cualquier persona en España entienda su dinero,
sus derechos y los datos públicos de su país. Sin cuentas, sin publicidad y sin seguimiento: todo se calcula en el navegador.

**Una pregunta, una respuesta comprensible y todas las evidencias necesarias para comprobarla.**

## Herramientas
Cada una responde a una pregunta. Su README explica cómo funciona, dónde está su código y de dónde salen sus datos.

| Necesidad | Herramienta | Pregunta |
|-----------|-------------|----------|
| Mi dinero | [Mi Nómina](apps/mi-nomina/README.md) | ¿Cuánto voy a cobrar al mes? |
| | [Mi Poder Adquisitivo](apps/mi-poder-adquisitivo/README.md) | ¿Cuánto vale hoy mi dinero de entonces? |
| | [Economía Familiar](apps/economia-familiar/README.md) | ¿Llego a fin de mes? ¿Cuánto puedo ahorrar? |
| | [Mi Autónomo](apps/mi-autonomo/README.md) | ¿Cuánto me queda de verdad como autónomo? |
| | [Ahorrar con cabeza](apps/ahorrar-con-cabeza/README.md) | ¿Cuánto debería ahorrar y cuánto me cuesta una deuda? |
| Mi casa | [Mi Hipoteca](apps/mi-hipoteca/README.md) | ¿Cuánto me costará la hipoteca? |
| | [Mi Luz](apps/mi-luz/README.md) | ¿Qué pago exactamente en mi factura de la luz? |
| | [Hogar Preparado](apps/hogar-preparado/README.md) | ¿Qué necesito si hay un apagón o una emergencia? |
| Mi vida | [Ayudas a mi Alcance](apps/ayudas-a-mi-alcance/README.md) | ¿Qué ayudas públicas podrían corresponderme? |
| | [Conoce tus Derechos](apps/conoce-tus-derechos/README.md) | ¿Qué dice la ley sobre mi trabajo, mi alquiler y mis compras? |
| | [Trámites Fácil](apps/tramites-facil/README.md) | ¿Cómo hago este trámite? |
| Mi país | [Observatorio España](apps/observatorio-espana/README.md) | ¿Cómo va España? |
| | [Observatorio Municipal](apps/observatorio-municipal/README.md) | ¿Cómo está mi municipio? |

Además: el [portal](apps/portal/README.md), que reúne y busca las herramientas, y un [servidor MCP](apps/mcp/README.md) para que
asistentes como Claude usen los mismos cálculos y datos, con sus fuentes.

## Principios
- **Fuentes oficiales** con fecha de revisión; nada inventado ni rellenado. Las cifras normativas, solo las de `docs/PARAMETROS-VERIFICADOS.md`.
- **Tipo de cifra visible**: dato oficial, cálculo propio, estimación, proyección o simulación.
- **Neutralidad**: sin orientación del voto, sin recomendaciones de productos y sin atribuir automáticamente los cambios al gobierno de turno.
- **Privacidad por diseño**: los datos personales no salen del navegador; lo que se guarda, se guarda solo en él.
- **Accesible**: revisado con axe-core (WCAG 2.1 AA), en tema claro y oscuro, en móvil y escritorio.

## Cómo funciona
Tres capas, cada una con su sitio:
```
1. DATOS     data/       todo lo que se muestra o se usa en un cálculo, con su fuente y fecha
                         (series, cifras de la ley, fichas de contenido). Se actualiza aquí: a mano o con GitHub Actions.
                │
2. LÓGICA    libs/       leen data/ y calculan, analizan y buscan: funciones puras, con tests (sin interfaz)
                │
3. VISUAL    apps/       pantallas Angular hechas con @ca/ui: gráficas, cifras y explicaciones. No llevan cifras escritas
                         ni leen data/ directamente (lo impide el lint).

Publicación: scripts/build-pages.mjs ─▶ dist/site/ (una app instalable por herramienta y los datos en datos/) ─▶ GitHub Pages
Asistentes:  apps/mcp usa las mismas librerías y datos para responder por MCP.
```
- **Datos** (`data/`, ver su [README](data/README.md)): las series (inflación, paro, vivienda…) las descargan los scripts de
  `scripts/data/`, y el workflow «Actualizar datos» las propone cada semana en una pull request. Las cifras de la ley (`data/normativa/`)
  y las fichas (`data/contenido/`) se actualizan a mano tras leer la fuente oficial, y se registran en `docs/PARAMETROS-VERIFICADOS.md`.
- **Lógica** (`libs/`): `@ca/calculators` lee la normativa, `@ca/data-access` las series y el contenido, y `@ca/observatorio` los análisis.
- Cada herramienta sigue el mismo **marco en tres niveles** (`ca-tool` de `@ca/ui`): tus datos y la respuesta; «Afinar» para tu caso;
  y «Cómo lo calculamos», con el método y las fuentes.

## Estructura del repositorio
```
apps/           una carpeta por herramienta, más portal y mcp. Las apps no dependen entre sí.
libs/           código compartido (@ca/*), cada librería con su README:
  calculators/    fórmulas y parámetros legales (nómina, IRPF, préstamos, inflación, luz, autónomo…)
  observatorio/   análisis, pilares y modelos de datos del Observatorio España
  analysis/       motor de análisis: transformaciones de series y reglas de rigor
  search/         catálogo de herramientas y buscadores
  data-access/    carga de los ficheros de data/ y frescura de cada serie
  ui/             tema, marco de herramienta, campos, gráficas, iconos y PWA
  storage/        guardar, exportar e importar datos en el navegador
  utilities/      formato español (números, euros, fechas) y tipos comunes
data/           la capa de datos: series, normativa/, contenido/ y cifras editoriales (ver data/README.md)
scripts/        build-pages.mjs (publicación), og/ (imágenes al compartir) y data/ (actualización de datos, Python)
docs/           documentación: arquitectura, fuentes, registro de parámetros, diseño, despliegue y hoja de ruta
```
Más detalle en [`docs/`](docs/README.md): arquitectura, fuentes de datos, parámetros verificados, diseño, despliegue y hoja de ruta.

## Empezar
Necesitas Node 22 (la versión exacta está en `.nvmrc`; con nvm: `nvm use`) y, para los scripts de datos, Python 3.12.
```bash
npm ci                                       # instalar
npx nx serve mi-nomina                       # una app en local (cualquier carpeta de apps/)
npx nx run-many -t lint typecheck test build # comprobación completa
npm run format:check                         # formato
npm run build:pages && npm run serve:pages   # sitio completo en http://localhost:4300
npm run nueva-herramienta -- mi-id --nombre "Mi Herramienta" --necesidad dinero --pregunta "¿…?"   # esqueleto de una herramienta nueva
```

## Cómo aportar
Toda ayuda suma: corregir un dato, aclarar un texto, añadir un análisis, una calculadora o una herramienta. Las reglas son pocas y
estrictas: todo en español, **nada de datos, URLs ni requisitos legales inventados**, neutralidad y privacidad.

- **Has visto un error** (un dato, un cálculo, un texto confuso): abre una incidencia con el formulario «Error en un dato o un
  cálculo»; pide la herramienta, lo que ves, lo que esperabas y la fuente oficial. No hace falta saber programar.
- **Echas en falta algo**: el formulario «Propuesta de herramienta o mejora».
- **Quieres programar**: [`CONTRIBUTING.md`](CONTRIBUTING.md) tiene el mapa de dónde está cada cosa y recetas paso a paso para añadir
  un análisis, una serie de datos, una calculadora, una herramienta nueva o una herramienta del servidor MCP.

## Publicación
`npm run build:pages` genera `dist/site/` con todas las apps, los datos una sola vez, una PWA por app (para usarla sin conexión) y la
vista previa al compartir de cada herramienta. Las direcciones de herramientas fusionadas redirigen a las nuevas.

Dos automatismos de GitHub Actions, apagados hasta activarlos con variables del repositorio (ver `docs/DEPLOYMENT.md`):
- **Publicación** (`pages.yml`): cada cambio en `main` se publica en GitHub Pages si `PUBLICAR_PAGES` vale `true`.
- **Datos** (`datos.yml`): cada lunes actualiza las series y propone los cambios en una pull request si `DATOS_AUTOMATICOS` vale `true`.

## Licencia
- **Código**: [GNU AGPL v3.0 o posterior](LICENSE). Puedes usarlo, estudiarlo, modificarlo y redistribuirlo; si publicas una
  versión modificada, también como servicio web, debes compartir su código con la misma licencia.
- **Contenidos** (textos, análisis, documentación y gráficas): [CC BY 4.0](LICENSE-CONTENIDOS). Reutilízalos citando «Ciudadano Abierto».
- **Datos** de `data/`: los publica cada organismo oficial con sus propias condiciones de reutilización; cada serie indica su fuente.
