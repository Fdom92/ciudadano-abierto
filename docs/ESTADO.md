# Estado (29 de noviembre de 2026)

## Decisiones de la persona responsable
- Nx + Angular para todo.
- Observatorio España se migra **completo** a Angular en V0.1, sin perder funcionalidades.
- Los nuevos tipos de gráfica (barras pareadas, descomposición, escalones…) se construyen cuando haya series oficiales que los usen; no con datos de ejemplo.

## Hecho
- Librerías con tests: `utilities`, `storage`, `data-access`, `calculators` (60 tests), `ui` (tema claro/oscuro, estructura común,
  avisos, cifras con clase de valor, fuentes, campos de formulario, gráficas de líneas y barras accesibles y exportables como PNG),
  `search` (catálogo de 15 herramientas, buscador tolerante y buscador de la V10 portado con sus 27 consultas como tests),
  `analysis` (motor declarativo: índice base 100, tasas encadenadas, reparto por cada 100, validación de rigor).
- **Portal**: presentación, buscador, catálogo por categorías con versión y estado, acerca, privacidad, principios y borrado de datos.
- **Apps con cálculo funcional**: Mi Nómina (y comparación), Mi Hipoteca (amortización anticipada y comparación),
  Mi Poder Adquisitivo (serie de Eurostat), Mi Jubilación, Mi Autónomo, Mi Energía, Mi Factura (y comparación),
  Aprende Finanzas (interés compuesto, fondo de emergencia, endeudamiento), Hogar Preparado (agua, kit verificado, revisión, plan familiar),
  Economía Familiar (registro, balance, categorías, objetivo, exportar, importar y borrar), Observatorio Municipal (buscador y ficha).
- **Conoce tus Derechos**: solo artículos del Estatuto leídos en el BOE (37.3, 48.4, 53, 56), con buscador por necesidad.
- **Ayudas a mi Alcance y Trámites Fácil**: páginas base sin requisitos ni pasos, hasta verificarlos en la fuente oficial.
- **Observatorio España en Angular**: las 12 rutas de la V10, el buscador ciudadano, 10 análisis del MVP (6 publicados, 4 pendientes
  de series oficiales), galería con filtros, niveles 1–3 en cada análisis, y el cuaderno con la clave `oe-records` de la V10.
- Datasets en `data/` (idénticos a la v10); scripts de actualización en `scripts/data/` **aún no ejecutados** desde su nueva ubicación.

### Observatorio: migración completada
- Portadas todas las funciones de la V10: Dinero público (recaudación, ejecución, presupuestos, contratos, subvenciones,
  altos cargos, cooperación, deuda, pensiones y Tu bolsillo), Indicadores (periodo, índice, UE, hitos, CSV, presidencias),
  Resultados por tema (indicadores del ámbito y comparativa OCDE), Programas (búsqueda en los PDF y simulador presupuestario),
  Debate (cobertura y transcripción), Territorios (mapa, jerarquía, renta, deuda, paro, indicadores de Madrid y compromisos),
  preguntas guiadas por sección, panel de indicadores y Fuentes (cobertura, descargas e inventario de lecturas).
- **No portado a propósito**: el laboratorio de la deducción del IRPF de 2026 (`calculator` en observatorio.js). Sus umbrales
  (590,89 €, 20.048,45 €, 6.500 €) no están en `docs/PARAMETROS-VERIFICADOS.md`; se incorporará cuando se verifiquen en el BOE.
- Gráficas al estilo infografía: etiquetas al final de cada línea, brecha sombreada, hitos fechados neutrales, CSV, ancho adaptable;
  análisis con cifra destacada, contraste entre fuentes y matices para interpretar.

## Pendiente, en este orden
1. Revisión de las gráficas con la persona responsable; ampliar el catálogo de análisis cuando haya series (nuevos tipos de gráfica de `docs/OBSERVATORIO-ANALISIS.md` §4 según se necesiten).
2. Contenido verificado de Ayudas y Trámites; derechos del consumidor y del alquiler (requieren lectura del BOE).
3. README y ROADMAP por app; prueba visual en móvil de todas las apps.
4. Build conjunto, GitHub Pages, workflow de datos y PWA (service worker y manifiesto).
5. Documentación de la sección 12 de la especificación.

## Diseño previsto para el despliegue
- Cada app se compila con `baseHref` `/<repo>/<app>/` y rutas hash, para que las recargas funcionen en Pages.
- Datos una sola vez en `/<repo>/datos/`; las apps los leen en `../datos/` (en desarrollo, `data/` como asset en `datos/`).

## Bloqueos
- La red de la sesión en la nube no llega a Eurostat, INE, BOE, AEAT ni Seguridad Social (29/11/2026):
  no se pueden incorporar series nuevas ni recomprobar parámetros desde aquí.

## Decisiones abiertas
- Licencia (la especificación pide software libre, sin concretar cuál).
- GitHub Pages con repositorio privado exige un plan de pago de GitHub; con repositorio público es gratis.
