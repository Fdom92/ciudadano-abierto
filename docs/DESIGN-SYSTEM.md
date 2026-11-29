# Sistema de diseño

Fuente única: `libs/ui/src/styles/theme.css` y los componentes de `@ca/ui`. Referencia visual: Observatorio España V10.

## Principios
- **Claro y sencillo**: una cifra protagonista, una frase que la explica y el detalle plegado.
- **Lo imprescindible a la vista**: en formularios, el resto en «Más opciones»; en móvil, el resultado primero.
- **Origen siempre visible**: fuentes al pie y clase de cifra (dato oficial, cálculo propio, estimación, proyección, simulación).
- **Neutralidad visual**: paleta categórica sin asociación partidista; el signo de un valor no se pinta como bueno o malo.
- **Accesible**: objetivo de contraste WCAG AA (pendiente de auditoría), foco visible, tablas equivalentes a cada gráfica, `aria-live` en resultados, movimiento reducido.

## Tokens
Colores (`--ca-bg`, `--ca-surface`, `--ca-text`, `--ca-muted`, `--ca-accent`, `--ca-brand`, estados `ok`/`warn`/`bad`),
paleta de series `--ca-s1`…`--ca-s5`, radio `--ca-radius`. Tema claro y oscuro (`data-theme`), recordado en el navegador.

## Componentes
| Componente | Uso |
|------------|-----|
| `ca-shell` | Cabecera, navegación por secciones, pie y cambio de tema |
| `ca-page-header`, `ca-notice`, `ca-sources` | Título, avisos (información, estimación, advertencia) y fuentes con fecha |
| `ca-stat`, `ca-spark-card` | Cifra destacada con clase de valor; indicador con minigráfica |
| `ca-number`, `ca-select`, `ca-checkbox` | Campos con etiqueta, unidad y ayuda (coma decimal) |
| `ca-line-chart` | Líneas con etiqueta final, brecha sombreada, hitos, tabla accesible y descarga PNG/CSV |
| `ca-bar-chart` | Barras con signo y valores rotulados |

## Infografía de análisis (Observatorio)
Cabecera (tema y periodo) · pregunta · cifra grande con frase · gráfica simple · interpretación · fuentes al pie.
En el análisis completo: contraste con otras fuentes, matices numerados, método y limitaciones, y datos de origen.
Catálogo de tipos de gráfica previstos: `docs/OBSERVATORIO-ANALISIS.md` §4.
