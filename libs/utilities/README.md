# @ca/utilities

Piezas comunes sin dependencias.

- `format.ts`: formato español de números, euros, porcentajes y fechas (`formatNumber`, `formatEur`, `formatPct`, `formatDate`), `round2`
  para céntimos, `fold` para comparar sin tildes ni mayúsculas, y `MISSING` (el texto «Sin dato»).
- `models.ts`: tipos comunes, como `SourceRef` (una fuente con enlace) y `ValueKind` (dato oficial, cálculo propio, estimación,
  proyección o simulación) con sus etiquetas.

## Tests
`npx nx test utilities`
