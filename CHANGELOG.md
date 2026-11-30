# Cambios

## 0.1.0 · primera versión pública (preparada el 30/11/2026)

### Herramientas
- Portal y 15 herramientas en Angular: 12 disponibles, Conoce tus Derechos con 7 respuestas verificadas en el BOE,
  y Ayudas a mi Alcance y Trámites Fácil marcadas «Próximamente» hasta tener contenido verificado.
- Calculadoras: retención de IRPF (algoritmo AEAT 2026), nómina, préstamos, ahorro, inflación, agua, presupuesto, energía,
  factura y autónomo. Cotizaciones 2026, SMI y tramos del RETA leídos en el BOE (Orden PJC/297/2026 y Real Decreto 126/2026).
- Resultado principal arriba, método y fuentes en cada calculadora; ejemplos para empezar en Economía Familiar y Observatorio Municipal.

### Observatorio España
- Migrado completo de la V10 (12 rutas, buscador con sus 27 consultas, cuaderno `oe-records`) y reorganizado en 8 pilares.
- 30 análisis interpretativos: pregunta, cifra destacada, gráfica, interpretación, contraste entre fuentes, matices, datos de origen,
  método y limitaciones. Estado de las 65 gráficas del catálogo en `docs/OBSERVATORIO-ANALISIS.md`.
- 65 series de Eurostat, series de la EPA (INE) y pensiones de la Seguridad Social, con scripts de actualización probados.
- Contraste independiente: verificaciones de Newtral y EFE Verifica, evaluaciones de la AIReF, precios de oferta de Fotocasa frente a
  los del INE y principales problemas de España según el barómetro del CIS (con su evolución desde mayo de 2026).
- Cada pestaña empieza por lo más relevante de sus datos (motor de hallazgos con puntuación de relevancia); la pestaña de territorio
  se retira en favor del Observatorio Municipal.
- Página «Estado de los datos» con la frescura de cada serie.

### Plataforma
- Sitio conjunto para GitHub Pages con PWA por app (funciona sin conexión).
- Workflows de comprobación, publicación y actualización semanal de datos por pull request, con interruptores.
- Librería `@ca/observatorio` y servidor MCP (`apps/mcp`) con 11 herramientas de solo lectura.
- Licencia: código AGPL-3.0-or-later y contenidos CC BY 4.0.
