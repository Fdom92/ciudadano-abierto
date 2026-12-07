# Hoja de ruta

Principio: **una pregunta, una respuesta comprensible y todas las evidencias necesarias para comprobarla.** Antes que más herramientas,
que las que hay sean excelentes y estén al día. Lo ya publicado está en `CHANGELOG.md`; el detalle de cada herramienta, en `apps/<app>/ROADMAP.md`.

## Versión actual: 1.0
13 herramientas con el mismo marco y capa de datos única (`data/`). La 1.0 amplía las herramientas: retribución flexible en Mi Nómina,
hipotecas variables y mixtas con el Euríbor oficial, placas según el tejado y batería de respaldo en Mi Luz, reserva de comida, ayudas por
comunidad autónoma (empezando por Madrid) y deducción por maternidad, y trámites de pasaporte, certificado en el móvil y Carpeta Ciudadana.

## En preparación: 1.5
Reúne trabajo de las próximas versiones, por bloques y en este orden: aviso de caducidad de las cifras de la ley (**hecho**), carga por
partes y comparación de municipios en el Observatorio Municipal (**hecho**), más ayudas y contenido verificado (lo de la 1.1; **hecho**) itinerarios «¿Qué hago si…?» (lo de la
1.3; **hecho**), catálogo de series ampliado con metadatos de cada serie (**hecho**) y herramientas que lo usan: IPC por grupos de gasto
en Mi Poder Adquisitivo, pensiones frente a salarios y «Poder adquisitivo: depende de la medida» en el Observatorio, y «a igual salario
real» (reglas de 2019 frente a las actuales) en Mi Nómina y el Observatorio (**hecho**). Queda la exactitud comprobada (lo de la 1.2).

## Próximas versiones
| Versión | Objetivo | Qué incluye |
|---------|----------|-------------|
| **1.1** | Más ayudas y contenido verificado | Ayudas de más comunidades autónomas (empezando por las más pobladas), bono social, subsidios por desempleo y pensiones no contributivas. Trámites: padrón, tarjeta sanitaria y antecedentes penales. Derechos: baja médica y reclamaciones. Todo lo que hoy figura como «sin verificar» en `docs/PARAMETROS-VERIFICADOS.md`, solo tras leerlo en la fuente oficial. |
| **1.2** | Exactitud comprobada | Casos oficiales en los tests de todas las calculadoras (hoy: retención con el simulador de la AEAT y tabla del IMV; faltan cotizaciones, RETA, hipoteca y factura). Impuesto eléctrico e IVA según la fecha de la factura en Mi Luz. |
| **1.3** | ¿Qué hago si…? | Itinerarios por situaciones de vida (tengo un hijo, me quedo en paro, me independizo) que encadenan ayudas, trámites y derechos ya verificados. |
| **1.4** | Datos siempre al día | Cifras de más años anteriores (hoy solo 2019) para comparar «a igual salario real» en Mi Nómina y en el Observatorio. |

En todas las versiones: auditoría funcional, prueba con lector de pantalla, revisión de fuentes y pruebas con personas usuarias reales.

Mejoras por herramienta que pueden entrar en cualquier versión (detalle en su `ROADMAP.md`): análisis visuales avanzados del Observatorio España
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
- **Rendimiento**: unos 80 KB por herramienta; el Observatorio Municipal carga por partes (índice de unos 98 KB comprimido y una provincia al elegir).
- **Mantenimiento**: solo se añaden herramientas que se puedan mantener al día.
