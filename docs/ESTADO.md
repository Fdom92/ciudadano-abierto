# Estado (29 de noviembre de 2026)

## Decisiones de la persona responsable
- Nx + Angular para todo.
- Observatorio España se migra **completo** a Angular en V0.1, sin perder funcionalidades.

## Hecho
- Workspace, portal y 15 apps generadas: **siguen siendo la plantilla vacía de Nx**.
- `libs/utilities`, `libs/storage` y `libs/data-access`, con tests.
- `libs/calculators` (60 tests): parámetros 2026 con fuente y estado de verificación, retención IRPF (algoritmo AEAT),
  nómina, préstamos, ahorro y jubilación, inflación, agua, presupuesto, energía y factura, y autónomo. Límites en su README.
- Datasets en `data/` (idénticos a la v10) y scripts de actualización en `scripts/data/`
  (rutas cambiadas a `data/`, **aún no ejecutados** desde su nueva ubicación).

## Pendiente, en este orden
1. `libs/analysis`: motor declarativo de análisis interpretativos (ver `docs/OBSERVATORIO-ANALISIS.md`), con tests.
2. `libs/ui`: cabecera, navegación, pie, tema claro/oscuro, gráficas (las visualizaciones del encargo y los 19 tipos de `docs/OBSERVATORIO-ANALISIS.md`, §4), tablas, estados y fuentes. Referencia visual: CSS de `legacy/`.
3. `libs/search`: catálogo de herramientas y análisis, y búsqueda tolerante; portar `buscador.js` e `intenciones.js` con sus 27 consultas como tests.
4. Migrar las 12 rutas de Observatorio: inicio, cuentas, politicas, electoral, contraste, datos, debate, programas,
   pactos, territorios, metodo, cuaderno. El cuaderno usa la clave local `oe-records`: hay que conservarla.
   El panel «actual» ya estaba desactivado en la v10 (`livePanel` devuelve vacío).
   Situación de España se reorganiza en torno a los análisis visuales; MVP de diez análisis, seis viables hoy
   y cuatro pendientes de series oficiales (`docs/OBSERVATORIO-ANALISIS.md`, §3).
5. Portal y las 14 apps restantes; README y ROADMAP por app.
6. Build conjunto, GitHub Pages, workflow de datos y PWA.
7. Documentación de la sección 12 de la especificación.

## Diseño previsto para el despliegue
- Cada app se compila con `baseHref` `/<repo>/<app>/` y rutas hash, para que las recargas funcionen en Pages.
- Datos una sola vez en `/<repo>/datos/`; las apps los leen en `../datos/` (en desarrollo, `data/` como asset en `datos/`).

## Bloqueos
- La red de la sesión en la nube no llega a Eurostat, INE, BOE, AEAT ni Seguridad Social (29/11/2026):
  no se pueden incorporar series nuevas ni recomprobar parámetros desde aquí.

## Decisiones abiertas
- Licencia (la especificación pide software libre, sin concretar cuál).
- GitHub Pages con repositorio privado exige un plan de pago de GitHub; con repositorio público es gratis.
