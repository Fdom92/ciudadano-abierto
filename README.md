# Ciudadano Abierto

Herramientas públicas, gratuitas y de código abierto para que cualquier persona en España entienda su dinero,
sus derechos y los datos públicos de su país. Sin cuentas, sin publicidad y sin seguimiento: todo se calcula en el navegador.

## Herramientas

| Categoría | Herramientas |
|-----------|--------------|
| Transparencia y ciudadanía | Observatorio España · Observatorio Municipal |
| Economía y finanzas | Mi Nómina · Mi Hipoteca · Mi Poder Adquisitivo · Mi Jubilación · Economía Familiar · Mi Autónomo · Aprende Finanzas |
| Hogar y sostenibilidad | Hogar Preparado · Mi Energía · Mi Factura |
| Derechos y servicios públicos | Ayudas a mi Alcance · Conoce tus Derechos · Trámites Fácil |

Cada app tiene su `README.md` (qué hace, fuentes y límites) y su `ROADMAP.md` en `apps/<app>/`.

**Servidor MCP** (`apps/mcp`): permite que asistentes como Claude consulten los indicadores, los análisis y las calculadoras, con sus fuentes. Ver `apps/mcp/README.md`.

## Principios
- **Fuentes oficiales** con fecha de revisión; nada inventado ni rellenado.
- **Tipo de cifra visible**: dato oficial, cálculo propio, estimación, proyección o simulación.
- **Neutralidad**: sin orientación del voto, sin recomendaciones de productos y sin atribuir automáticamente los cambios al gobierno de turno.
- **Privacidad por diseño**: los datos personales no salen del navegador.

## Desarrollo
```bash
npm ci                                   # instalar
npx nx serve portal                      # una app en local (cambia «portal» por cualquier otra)
npx nx run-many -t test build            # comprobación completa
npm run build:pages && npm run serve:pages   # sitio completo en http://localhost:4300
```

Estructura: Nx + Angular (componentes independientes, señales, sin zone.js).
- `apps/`: el portal y las 15 herramientas. Las apps no dependen entre sí.
- `libs/`: `@ca/ui` (diseño y gráficas), `@ca/calculators`, `@ca/analysis`, `@ca/observatorio` (dominio del Observatorio), `@ca/search`, `@ca/data-access`, `@ca/storage`, `@ca/utilities`.
- `data/`: conjuntos de datos compartidos; `scripts/data/`: scripts de actualización.
- `docs/`: especificación, estado, parámetros verificados y documentación del Observatorio.

## Publicación
`npm run build:pages` genera `dist/site/` con todas las apps, los datos una sola vez y una PWA por app (manifiesto y
service worker para usarla sin conexión). Con Pages activado, cada cambio en `main` se publica solo y los datos de Eurostat e INE
se proponen cada semana en una pull request. Ambos están apagados hasta activarlos: ver `docs/DEPLOYMENT.md`.

## Licencia
- **Código**: [GNU AGPL v3.0 o posterior](LICENSE). Puedes usarlo, estudiarlo, modificarlo y redistribuirlo; si publicas una
  versión modificada, también como servicio web, debes compartir su código con la misma licencia.
- **Contenidos** (textos, análisis, documentación y gráficas): [CC BY 4.0](LICENSE-CONTENIDOS). Reutilízalos citando «Ciudadano Abierto».
- **Datos** de `data/`: los publica cada organismo oficial con sus propias condiciones de reutilización; cada serie indica su fuente.
