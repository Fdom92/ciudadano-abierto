# Observatorio España

Edición de investigación del 27 de noviembre de 2026. La portada, los indicadores, los análisis, el debate, el buscador de programas, el seguimiento y el directorio se pueden consultar localmente. Requiere Node 20 o posterior. Ejecuta `npm run dev` y abre http://localhost:3000. El proyecto usa módulos JavaScript nativos. El cuaderno se guarda en el navegador; su exportación incluye los registros de la edición inicial.

## Datos y reproducción

Los JSON de `web/datos/` permiten revisar y reutilizar los valores originales de esta edición. Cada serie conserva sus periodos, valores, unidades, fuentes y notas. El CSV del gráfico refleja el intervalo y la escala seleccionados. El histórico Eurostat tiene las consultas exactas en `profile.machineUrl` y las marcas de la fuente. El script `scripts/actualizar-series.py` descarga las series de España y la UE. Ejecútalo sobre una ruta temporal, revisa la lista de errores y compara las revisiones antes de sustituir el histórico local. La aplicación en línea conserva la última respuesta validada de cada serie.

El directorio territorial utiliza los CSV del censo anual del INE (provincias y municipios). El script `scripts/territorios.py` acepta ambos y una ruta de salida. El índice temático de los programas usa los cuatro PDF de las candidaturas y la extracción de texto por página física. El índice no asigna viabilidad a una medida por la frecuencia de una palabra. La transcripción comentada del podcast sirve para localizar intervenciones. La emisión original y las verificaciones externas sirven para revisar la atribución. Una posición expresada por el comentarista no se atribuye a los candidatos.

## Despliegue y actualización

### Buscador V10 y migración

La búsqueda se ejecuta íntegramente en JavaScript en el navegador: identifica frases, sinónimos, intenciones temáticas, periodos y errores simples de escritura; conserva las consultas específicas de territorio, presupuestos y propuestas. No utiliza un LLM ni necesita claves, servicios de embeddings o una API de pago. Añade intenciones en `web/intenciones.js` y pruebas de regresión en `scripts/test-search.mjs`. Ejecuta `node scripts/test-search.mjs` para verificarlas.

El ZIP contiene el código fuente, scripts y datos de la edición, sin credenciales ni identidad del sitio alojado. Para pasar a GitHub Pages, publica el contenido de `web/` como archivos estáticos desde la raíz del sitio elegido. Las actualizaciones automáticas del Worker y su almacenamiento no se trasladan a Pages; requieren un proceso de actualización que regenere los JSON (por ejemplo, GitHub Actions). La edición incluida es la instantánea local, no una exportación del almacenamiento remoto. Para convertirlo en PWA, añade un manifiesto, iconos, service worker y una estrategia explícita de refresco de los datos.

La web estática puede servirse desde `web/`. Para generar el ZIP de código y el Worker de Sites, ejecuta `npm run build` con Python 3 disponible. El sitio desplegado utiliza un almacén R2 para las series revisadas de Eurostat. Para una instalación propia hay que configurar la identidad del sitio y el almacenamiento en el servicio elegido. La edición estática funciona sin ellos.

El servidor solo actualiza las consultas del catálogo fijadas en el código. Valida dimensiones, años y observaciones antes de guardar. Consulta `web/actualizacion.md` para la tarea semanal. Las evidencias de cumplimiento y las verificaciones políticas se revisan editorialmente.

## Cobertura y límites

La ficha «Fuentes y cobertura» presenta cantidades y limitaciones. Las series tienen distintas fechas de cierre, periodos y definiciones. Las fuentes pueden compartir la medición original. Incluir varias interpretaciones no multiplica las observaciones. Los años completos dentro de cada presidencia son una convención para las comparaciones, sin atribución causal automática. La búsqueda en los cuatro programas cubre sus páginas indexadas. La auditoría individual de compromisos y declaraciones es parcial. A fecha de corte quedan por documentar las proclamaciones definitivas, la investidura y los pactos posteriores al 29-N.
