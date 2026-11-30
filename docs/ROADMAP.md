# Hoja de ruta

Principio: **una pregunta, una respuesta comprensible y todas las evidencias necesarias para comprobarla.** No hacen falta más herramientas por
ahora: hace falta que las que hay sean excelentes. Decidido tras la auditoría del 30/11/2026 (documento «Auditoría de Ciudadano Abierto 0.1»).

## V0.1 (actual, beta)
- Portal y 15 herramientas en Angular, todas con contenido verificado. Observatorio España con 30 análisis interpretativos.
- Sitio conjunto para GitHub Pages, PWA, servidor MCP y actualización semanal de datos.

## Regla de diseño común
Tres niveles en cada herramienta:
1. **Inmediato**: los datos esenciales (2 o 3 campos) y la respuesta en una frase y un número. Sin resultados de ejemplo que se confundan con el tuyo.
2. **Personalizado**: «Afinar el cálculo» con las circunstancias personales.
3. **Detallado**: método, fuentes y explicaciones, plegado.

Objetivos (no reglas rígidas): menos de 25 palabras antes del primer campo y el primer campo visible en el móvil sin desplazarse; avisos de una línea;
un bloque «Siguiente paso» que enlace con la herramienta que sigue.

## Versiones
| Versión | Objetivo |
| --- | --- |
| 0.2 | Componentes compartidos (formulario, resultado, avisos, fuentes, navegación) y experiencia móvil común en las 15 herramientas |
| 0.3 | Hecho (30/11/2026): Mi Luz (Mi Factura + Mi Energía), Ahorrar con cabeza (Mi Jubilación + Aprende Finanzas) y portal por necesidades; 13 herramientas, 14 con ¿Qué hago si…? |
| 0.4 | ¿Qué hago si…?: itinerarios por situaciones de vida que reutilizan ayudas, trámites y derechos |
| 0.5 | Más ayudas (bono social, subsidios, paro), trámites (padrón, tarjeta sanitaria) y derechos (baja médica, reclamaciones), tras verificarlos |
| 0.6 | Análisis visuales avanzados del Observatorio España (`docs/OBSERVATORIO-ANALISIS.md`) |
| 1.0 | Auditoría funcional, accesibilidad con lector de pantalla, revisión de fuentes y pruebas con usuarios reales |

## Catálogo (0.3)
| Necesidad | Herramientas |
| --- | --- |
| Mi dinero | Mi Nómina · Mi Autónomo · Mi Poder Adquisitivo · Economía Familiar · Ahorrar con cabeza |
| Mi casa | Mi Hipoteca · Mi Luz · Hogar Preparado |
| Mi vida | ¿Qué hago si…? · Ayudas a mi Alcance · Trámites Fácil · Conoce tus Derechos |
| Mi país | Observatorio España (Vistazo y A fondo) · Observatorio Municipal |

## Criterios que se vigilan en cada versión
- **Exactitud**: pruebas automáticas frente a casos oficiales (hoy: retención AEAT, tabla del IMV). Faltan cotizaciones, hipoteca, factura y RETA.
- **Actualización**: calendario de caducidad de cada parámetro (retenciones y cotizaciones cada enero, IMV, SMI, tasas, artículos de ley).
- **Accesibilidad**: axe-core sin errores (30/11/2026); falta la prueba con lector de pantalla.
- **Rendimiento**: unos 80 KB por herramienta; Observatorio Municipal debe cargar su directorio por partes (hoy 1,3 MB antes del buscador).
- **Mantenimiento**: una ficha por herramienta con qué revisar, cuándo y dónde; solo se añaden herramientas que se puedan mantener.

El detalle por herramienta está en `apps/<app>/ROADMAP.md`; el estado de trabajo, en `docs/ESTADO.md`.
