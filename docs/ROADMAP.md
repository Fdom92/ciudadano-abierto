# Hoja de ruta

Principio: **una pregunta, una respuesta comprensible y todas las evidencias necesarias para comprobarla.** Antes que más herramientas,
que las que hay sean excelentes y estén al día. Lo ya publicado está en `CHANGELOG.md`; el detalle de cada herramienta, en `apps/<app>/ROADMAP.md`.

## Versión actual: 0.5
13 herramientas con el mismo marco, capa de datos única (`data/`), vista previa al compartir, servidor MCP y todo lo necesario para que
alguien de fuera aporte (READMEs, recetas, plantillas y `npm run nueva-herramienta`).

## Próximas versiones
| Versión | Objetivo | Qué incluye |
|---------|----------|-------------|
| **0.6** | Más contenido verificado | Ayudas: bono social, subsidios por desempleo y pensiones no contributivas. Trámites: padrón, tarjeta sanitaria y antecedentes penales. Derechos: baja médica y reclamaciones. Todo lo que hoy figura como «sin verificar» en `docs/PARAMETROS-VERIFICADOS.md`, solo tras leerlo en la fuente oficial. |
| **0.7** | Exactitud comprobada | Casos oficiales en los tests de todas las calculadoras (hoy: retención con el simulador de la AEAT y tabla del IMV; faltan cotizaciones, RETA, hipoteca y factura). Impuesto eléctrico e IVA según la fecha de la factura en Mi Luz. |
| **0.8** | ¿Qué hago si…? | Itinerarios por situaciones de vida (tengo un hijo, me quedo en paro, me independizo) que encadenan ayudas, trámites y derechos ya verificados. |
| **0.9** | Datos siempre al día | Aviso automático cuando caduca la vigencia de una cifra de `data/normativa/` (en «Estado de los datos» y en la pull request semanal). Cifras de años anteriores para comparar «a igual salario real» en Mi Nómina y en el Observatorio. |
| **1.0** | Versión estable | Auditoría funcional, prueba con lector de pantalla, revisión de todas las fuentes y pruebas con personas usuarias reales. |

Mejoras por herramienta que pueden entrar en cualquier versión (detalle en su `ROADMAP.md`): IPC por grupos de gasto en Mi Poder Adquisitivo,
comparar dos municipios y carga por partes en el Observatorio Municipal, análisis visuales avanzados del Observatorio España
(`docs/OBSERVATORIO-ANALISIS.md`) y varios periodos horarios en Mi Luz.

## Para empezar a aportar
Tareas acotadas, buenas para un primer cambio (receta de cada una en `CONTRIBUTING.md`):
- **Añadir un trámite o un derecho** leído en la sede oficial o en el BOE: una ficha en `data/contenido/`.
- **Contrastar una calculadora** con un simulador oficial y dejar el caso como test (como el de la AEAT en `irpf-retencion.spec.ts`).
- **Añadir una serie de Eurostat** a `scripts/data/actualizar-series.py`, con su prueba sin red.
- **Revisar textos**: que cada pantalla se entienda sin conocimientos previos; avisos por el formulario de incidencias.

## Criterios que se vigilan en cada versión
- **Exactitud**: cada cifra de la ley, con su fuente y fecha en `data/normativa/`; casos oficiales en los tests.
- **Actualización**: retenciones y cotizaciones cada enero; IMV, SMI, tasas y artículos de ley cuando cambien.
- **Accesibilidad**: axe-core sin errores en tema claro y oscuro; falta la prueba con lector de pantalla.
- **Rendimiento**: unos 80 KB por herramienta; el Observatorio Municipal debe cargar su directorio por partes (hoy 1,3 MB).
- **Mantenimiento**: solo se añaden herramientas que se puedan mantener al día.
