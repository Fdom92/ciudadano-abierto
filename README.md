# Ciudadano Abierto

Herramientas públicas, gratuitas y de código abierto para que cualquier persona en España entienda su dinero,
sus derechos y los datos públicos de su país. Sin cuentas, sin publicidad y sin seguimiento: todo se calcula en el navegador.

**Una pregunta, una respuesta comprensible y todas las evidencias necesarias para comprobarla.**

## Herramientas

| Necesidad | Herramientas |
|-----------|--------------|
| Mi dinero | Mi Nómina · Mi Poder Adquisitivo · Economía Familiar · Mi Autónomo · Ahorrar con cabeza |
| Mi casa | Mi Hipoteca · Mi Luz · Hogar Preparado |
| Mi vida | Ayudas a mi Alcance · Conoce tus Derechos · Trámites Fácil |
| Mi país | Observatorio España · Observatorio Municipal |

Todas siguen la misma estructura en tres niveles: primero tus datos esenciales y la respuesta; después «Afinar» para tu caso;
al final, el método y las fuentes. El Observatorio España abre cada tema con un vistazo de una pantalla y deja el resto en «A fondo».

Cada app tiene su `README.md` (qué hace, fuentes y límites) y su `ROADMAP.md` en `apps/<app>/`. La hoja de ruta general está en
`docs/ROADMAP.md` y el estado del trabajo en `docs/ESTADO.md`.

**Servidor MCP** (`apps/mcp`): permite que asistentes como Claude consulten los indicadores, los análisis y las calculadoras, con sus fuentes. Ver `apps/mcp/README.md`.

## Principios
- **Fuentes oficiales** con fecha de revisión; nada inventado ni rellenado. Las cifras normativas, solo las de `docs/PARAMETROS-VERIFICADOS.md`.
- **Tipo de cifra visible**: dato oficial, cálculo propio, estimación, proyección o simulación.
- **Neutralidad**: sin orientación del voto, sin recomendaciones de productos y sin atribuir automáticamente los cambios al gobierno de turno.
- **Privacidad por diseño**: los datos personales no salen del navegador.
- **Accesible**: revisado con axe-core (WCAG 2.1 AA), en tema claro y oscuro, en móvil y escritorio.

## Desarrollo
```bash
npm ci                                       # instalar
npx nx serve portal                          # una app en local (cambia «portal» por cualquier otra)
npx nx run-many -t lint test build           # comprobación completa
npm run format:check                         # formato
npm run build:pages && npm run serve:pages   # sitio completo en http://localhost:4300
```

Estructura: Nx + Angular (componentes independientes, señales, sin zone.js).
- `apps/`: el portal y las herramientas. Las apps no dependen entre sí.
- `libs/`: `@ca/ui` (diseño, marco común de herramienta y gráficas), `@ca/calculators`, `@ca/analysis`, `@ca/observatorio`
  (dominio del Observatorio), `@ca/search`, `@ca/data-access`, `@ca/storage`, `@ca/utilities`.
- `data/`: conjuntos de datos compartidos; `scripts/data/`: scripts de actualización (Python, solo biblioteca estándar).
- `docs/`: hoja de ruta, estado, parámetros verificados, arquitectura, despliegue y documentación del Observatorio.

## Cómo aportar
Toda ayuda suma: corregir un dato, aclarar un texto, añadir un análisis, una calculadora o una herramienta. Las reglas son pocas y
estrictas: todo en español, **nada de datos, URLs ni requisitos legales inventados** (las cifras normativas, solo las de
`docs/PARAMETROS-VERIFICADOS.md`), neutralidad y privacidad.

- **Has visto un error** (un dato, un cálculo, un texto confuso): abre una incidencia en GitHub con la herramienta, lo que esperabas
  y la fuente oficial que lo respalda.
- **Quieres programar**: [`CONTRIBUTING.md`](CONTRIBUTING.md) tiene un mapa de dónde está cada cosa y recetas paso a paso para añadir
  un análisis, una serie de datos, una calculadora, una herramienta nueva o una herramienta del servidor MCP.
- La lógica va en `libs/` con tests; las apps solo componen la interfaz con los componentes de `@ca/ui`. Antes de la pull request:
  `npm run format` y `npx nx run-many -t lint typecheck test build`.

## Publicación
`npm run build:pages` genera `dist/site/` con todas las apps, los datos una sola vez y una PWA por app (manifiesto y
service worker para usarla sin conexión). Las direcciones de herramientas fusionadas (`mi-factura`, `mi-energia`,
`mi-jubilacion`, `aprende-finanzas`) redirigen a las nuevas.

Dos automatismos de GitHub Actions, apagados hasta activarlos con variables del repositorio (ver `docs/DEPLOYMENT.md`):
- **Publicación** (`pages.yml`): cada cambio en `main` se publica en GitHub Pages si `PUBLICAR_PAGES` vale `true`.
- **Datos** (`datos.yml`): cada lunes actualiza Eurostat, INE, pensiones de la Seguridad Social, Fotocasa, el barómetro del CIS
  y las verificaciones independientes, y propone los cambios en una pull request, si `DATOS_AUTOMATICOS` vale `true`.

## Licencia
- **Código**: [GNU AGPL v3.0 o posterior](LICENSE). Puedes usarlo, estudiarlo, modificarlo y redistribuirlo; si publicas una
  versión modificada, también como servicio web, debes compartir su código con la misma licencia.
- **Contenidos** (textos, análisis, documentación y gráficas): [CC BY 4.0](LICENSE-CONTENIDOS). Reutilízalos citando «Ciudadano Abierto».
- **Datos** de `data/`: los publica cada organismo oficial con sus propias condiciones de reutilización; cada serie indica su fuente.
