# @ca/ui

Todo lo visual compartido: tema, cabecera, marco común de herramienta, campos, cifras, fuentes, gráficas, iconos y PWA.
Principios y tokens de diseño: `docs/DESIGN-SYSTEM.md`.

## Ficheros
| Fichero | Qué contiene |
|---------|--------------|
| `styles/theme.css` | Tema claro y oscuro, tokens de color y clases comunes (`ca-card`, `ca-button`, `ca-table`…) |
| `shell.ts` | `ca-shell`: cabecera con icono, navegación por secciones, cambio de tema y pie |
| `tool.ts` | `ca-tool`: el marco en tres niveles (campos y resultado, «Afinar», «Cómo lo calculamos»), `ca-espera` y `ca-siguiente` |
| `fields.ts` | Campos `ca-number` (coma decimal; actualiza el resultado mientras se escribe), `ca-select`, `ca-checkbox` |
| `blocks.ts` | `ca-result-hero` (la cifra principal), `ca-stat`, `ca-sources`, `ca-notice`, `ca-method`, `ca-spark-card` |
| `charts.ts`, `chart-geometry.ts` | Gráficas de líneas y barras con tabla accesible y descarga PNG/CSV; la geometría, aparte y con tests |
| `iconos.ts` | Logo e icono de cada herramienta (trazos de 24 × 24); los usan la cabecera, el portal y las imágenes al compartir |
| `pwa.ts` | Registro del service worker para usar la app sin conexión |

## Cómo se monta una herramienta
```html
<ca-tool titulo="¿La pregunta?" intro="Una línea." afinar="Afinar: …">
  <ng-container caCampos>…campos esenciales…</ng-container>
  <ng-container caAfinar>…campos opcionales…</ng-container>
  <ng-container caResultado>…ca-result-hero y una frase…</ng-container>
  <div caDetalle>…método, desglose y ca-sources…</div>
  <ca-siguiente caSiguiente [pasos]="…" />
</ca-tool>
```

## Tests
`npx nx test ui`
