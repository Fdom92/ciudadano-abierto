# Estado (30 de noviembre de 2026)

## Decisiones de la persona responsable
- Nx + Angular para todo.
- Observatorio España se migra **completo** a Angular en V0.1, sin perder funcionalidades.
- Los nuevos tipos de gráfica (barras pareadas, descomposición, escalones…) se construyen cuando haya series oficiales que los usen; no con datos de ejemplo.

## Hecho
- Librerías con tests: `utilities`, `storage`, `data-access`, `calculators` (60 tests), `ui` (tema claro/oscuro, estructura común,
  avisos, cifras con clase de valor, fuentes, campos de formulario, gráficas de líneas y barras accesibles y exportables como PNG),
  `search` (catálogo de herramientas, buscador tolerante y buscador de la V10 portado con sus 27 consultas como tests),
  `analysis` (motor declarativo: índice base 100, tasas encadenadas, reparto por cada 100, validación de rigor).
- **Portal**: buscador como primer elemento, catálogo visual (icono del color de su categoría, nombre y frase), acerca, privacidad, principios y borrado de datos.
- **Apps con cálculo funcional**: Mi Nómina (y comparación), Mi Hipoteca (amortización anticipada y comparación),
  Mi Poder Adquisitivo (serie de Eurostat), Mi Jubilación, Mi Autónomo, Mi Energía, Mi Factura (y comparación),
  Aprende Finanzas (interés compuesto, fondo de emergencia, endeudamiento), Hogar Preparado (agua, kit verificado, revisión, plan familiar),
  Economía Familiar (registro, balance, categorías, objetivo, exportar, importar y borrar), Observatorio Municipal (buscador, ficha y comparación con provincia y España).
- **Conoce tus Derechos**: solo artículos del Estatuto leídos en el BOE (37.3, 48.4, 53, 56), con buscador por necesidad.
- **Ayudas a mi Alcance**: cuestionario y evaluación orientativa de cuatro ayudas leídas en la fuente oficial (IMV, Complemento de Ayuda para la Infancia,
  nacimiento y cuidado de menor, paro contributivo).
- **Trámites Fácil**: cuatro guías leídas en la sede oficial (renovar el DNI, Cl@ve, vida laboral, certificado digital de la FNMT).
- **Observatorio España en Angular**: las 12 rutas de la V10, el buscador ciudadano, análisis interpretativos (30 publicados a 30/11/2026), galería con filtros, niveles 1–3 en cada análisis, y el cuaderno con la clave `oe-records` de la V10.
- Datasets en `data/`; scripts de actualización en `scripts/data/`, ejecutados el 30/11/2026.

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

## Hecho también (29/11/2026, tarde)
- Observatorio reorganizado en 8 pilares (`docs/OBSERVATORIO-REVISION.md`); análisis publicados: 30, pendiente: 1 (IRPF a igual
  salario real, a falta de parámetros de años anteriores verificados). Estado de las 65 gráficas del catálogo: `docs/OBSERVATORIO-ANALISIS.md`, sección 5.
- Formularios más sencillos en las calculadoras («Más opciones») y resultado primero en móvil.
- Build conjunto (`npm run build:pages`) con datos una sola vez, PWA por app (manifiesto, service worker y funcionamiento sin conexión
  probado) y servidor local (`npm run serve:pages`).
- Workflows: comprobación en cada cambio, publicación manual en Pages y actualización manual de Eurostat por pull request.
- README del proyecto y README y ROADMAP de cada app.

## Hecho también (30/11/2026)
- Publicación automática en Pages y actualización semanal de Eurostat e INE, preparadas con interruptores (`PUBLICAR_PAGES`, `DATOS_AUTOMATICOS`).
- `scripts/data/actualizar-ine.py` (EPA) con pruebas sin red; página «Estado de los datos» con regla de frescura en `@ca/data-access`.
- Revisión de mantenibilidad: `@ca/observatorio` (dominio reutilizable), modelo tipado, un fichero por análisis, plantillas `.html`,
  Prettier a 160 columnas con comprobación en CI y `CONTRIBUTING.md` con convenciones y recetas.
- Servidor MCP (`apps/mcp`): 11 herramientas de solo lectura, probado con un cliente MCP real.

## Hecho también (30/11/2026, versión 0.1.0)
- Licencia: código AGPL-3.0-or-later (`LICENSE`) y contenidos CC BY 4.0 (`LICENSE-CONTENIDOS`).
- Datos descargados de Eurostat (16 series nuevas, 65 en total), INE (EPA) y Seguridad Social (pensiones, `actualizar-pensiones.py`),
  con inventario regenerable (`scripts/data/inventario-fuentes.mjs`). Entorno de la nube con acceso a Eurostat, INE, BOE, Seguridad Social y SEPE.
- Cotizaciones 2026, SMI y RETA leídos en el BOE y marcados `fuente-leida`.
- 30 análisis publicados; uno pendiente (`irpf-salario-real`).
- Ayudas a mi Alcance con cuatro ayudas verificadas; Trámites Fácil con cuatro guías verificadas. Cifra principal, método y fuentes en las calculadoras (`docs/EVALUACION-HERRAMIENTAS.md`).

## Hecho también (30/11/2026, primera versión de todas las herramientas)
- Conoce tus Derechos: 17 respuestas leídas en el BOE (Estatuto de los Trabajadores, LAU y Ley de Consumidores).
- Ayudas a mi Alcance: cuestionario y cuatro ayudas (IMV, Complemento de Ayuda para la Infancia, nacimiento y cuidado, paro contributivo).
- Trámites Fácil: cuatro guías (DNI, Cl@ve, vida laboral, certificado FNMT) con su propia dirección.
- Mi Autónomo: explica la cuota reducida de inicio (art. 38 ter LETA); su cuantía de 2026 no está publicada y no se muestra.
- Observatorio Municipal: renta y deuda por habitante frente a la provincia y España.
- Observatorio España: cuatro hallazgos a la vista y el resto plegado, «mejora/empeora» con su porqué en los análisis, glosario.
- Accesibilidad (axe-core, WCAG 2.1 AA, 23 páginas en claro y oscuro): sin errores; foco visible, contraste ≥ 4,5:1, sin desbordes a 320 px.

## Hecho también (30/11/2026, versión 0.2 en curso)
- Marco común de tres niveles (`libs/ui/src/lib/tool.ts`: `ca-tool`, `ca-espera`, `ca-siguiente`) aplicado a las calculadoras, Ayudas, Derechos, Trámites,
  Hogar Preparado, Economía Familiar y Observatorio Municipal. Sin resultados de ejemplo: se pide el dato y se muestra la respuesta.
- En el móvil, el primer campo está ahora entre 220 y 370 px (antes hasta 2.100) y hay entre 19 y 31 palabras antes de poder actuar (antes 30–63).
- Cabecera común: flecha para volver a todas las herramientas e icono de sol o luna para el tema.
- Comparar salarios, hipotecas y tarifas con el mismo marco; Derechos plegado por temas; Mi Hipoteca simula adelantos una vez, cada mes o cada año
  (reducir plazo o cuota).
- Observatorio España en dos niveles: «De un vistazo» (unas 3 pantallas en el móvil) y «A fondo» (`?vista=fondo`), en los temas, Dinero público y Gobierno.
- Revisión en escritorio: vistazo del Observatorio en dos columnas, buscador bajo el título y análisis principal por tema.

## Hecho también (30/11/2026, versión 0.3)
- Mi Luz une Mi Factura y Mi Energía (Mi factura, Comparar tarifas, Placas solares).
- Ahorrar con cabeza une Mi Jubilación y Aprende Finanzas (Fondo de emergencia, Jubilación, Deudas, Interés compuesto).
- Las direcciones antiguas (`/mi-factura/`, `/mi-energia/`, `/mi-jubilacion/`, `/aprende-finanzas/`) redirigen a las nuevas (`scripts/build-pages.mjs`).
- Portal por necesidades: Mi dinero, Mi casa, Mi vida y Mi país, con accesos directos a lo más buscado.
- Siguiente (0.4): ¿Qué hago si…?

## Para publicar la 0.1 (lo hace la persona responsable)
Ver la lista de comprobación de `docs/DEPLOYMENT.md`, sección «Publicar una versión».

## Pendiente después de la 0.1
Ver `docs/ROADMAP.md`.

## Despliegue
- Cada app se publica en `<sitio>/<app>/` con base relativa (`./`) y rutas con «#», así que funciona en cualquier subcarpeta.
- Datos una sola vez en `<sitio>/datos/`; el build añade `<meta name="ca-datos" content="../datos/">` (en desarrollo, `datos/` de la app).

## Decisiones tomadas
- Tras la auditoría (30/11/2026): diseño común en tres niveles (inmediato, personalizado, detallado); fusiones Mi Luz y Ahorrar con cabeza;
  Observatorio España en dos niveles dentro de la misma herramienta; portal por necesidades (Mi dinero, Mi casa, Mi vida, Mi país);
  «¿Qué hago si…?» con prioridad muy alta; nuevas calculadoras solo si están justificadas; publicar como beta; pruebas con usuarios reales. Plan en `docs/ROADMAP.md`.
- Licencia AGPL-3.0-or-later para el código y CC BY 4.0 para los contenidos (30/11/2026).
- Ayudas y Trámites se publican solo con contenido verificado en la fuente oficial (30/11/2026).
- GitHub Pages con repositorio privado exige un plan de pago de GitHub; con repositorio público es gratis.
