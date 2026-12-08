# Hoja de ruta

Principio: **una pregunta, una respuesta comprensible y todas las evidencias necesarias para comprobarla.** Antes que más herramientas,
que las que hay sean excelentes y estén al día. Lo ya publicado está en `CHANGELOG.md`; el detalle de cada herramienta, en `apps/<app>/ROADMAP.md`.

## Versión actual: 1.5
13 herramientas con el mismo marco y capa de datos única (`data/`). La 1.5 cierra lo que estaba previsto para las versiones 1.1 a 1.4:
aviso de caducidad de las cifras de la ley; carga por partes y comparación de municipios en el Observatorio Municipal; más ayudas
(subsidio por desempleo, pensión no contributiva, bono social y deducciones de Andalucía, Cataluña y la Comunitat Valenciana), trámites y
derechos verificados; itinerarios «¿Qué hago si…?»; catálogo de series con metadatos, IPC por grupos de gasto y comparaciones «a igual
salario real» con las reglas de 2019; y exactitud comprobada, con casos oficiales en los tests (Banco de España, CNMC, AEAT) y los
impuestos de Mi Luz según la fecha de la factura.

## Próximas versiones
No hay versiones nuevas planificadas. El trabajo previsto es de mantenimiento: cifras de la ley de cada año nuevo (el aviso de
caducidad dice cuáles toca revisar), series al día con el workflow semanal y correcciones.

Mejoras por herramienta que pueden entrar en cualquier momento (detalle en su `ROADMAP.md`): varios periodos horarios en Mi Luz, cifras de
más años anteriores para comparar «a igual salario real» (hoy, 2019), ayudas de más comunidades autónomas y análisis visuales avanzados
del Observatorio España (`docs/OBSERVATORIO-ANALISIS.md`). Siempre: auditoría funcional, prueba con lector de pantalla, revisión de
fuentes y pruebas con personas usuarias reales.

## Para empezar a aportar
Tareas acotadas, buenas para un primer cambio (receta de cada una en `CONTRIBUTING.md`):
- **Añadir un trámite o un derecho** leído en la sede oficial o en el BOE: una ficha en `data/contenido/`.
- **Contrastar una calculadora** con un simulador oficial y dejar el caso como test (como el de la AEAT en `irpf-retencion.spec.ts` o los
  de `scripts/casos-oficiales/`).
- **Añadir una serie de Eurostat** a `scripts/data/actualizar-series.py`, con su prueba sin red.
- **Revisar textos**: que cada pantalla se entienda sin conocimientos previos; avisos por el formulario de incidencias.

## Criterios que se vigilan en cada versión
- **Exactitud**: cada cifra de la ley, con su fuente y fecha en `data/normativa/`; casos oficiales en los tests.
- **Actualización**: retenciones y cotizaciones cada enero; IMV, SMI, tasas y artículos de ley cuando cambien.
- **Accesibilidad**: axe-core sin errores en tema claro y oscuro; falta la prueba con lector de pantalla.
- **Rendimiento**: unos 80 KB por herramienta; el Observatorio Municipal carga por partes (índice de unos 98 KB comprimido y una provincia al elegir).
- **Mantenimiento**: solo se añaden herramientas que se puedan mantener al día.
