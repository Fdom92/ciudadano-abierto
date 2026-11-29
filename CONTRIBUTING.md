# Cómo contribuir

Gracias por ayudar. Ciudadano Abierto es información pública: la exactitud importa más que la velocidad.

## Reglas
- **Todo en español**, interfaz y contenido.
- **No inventar datos, URLs ni requisitos legales.** Las cifras normativas solo se usan si están en `docs/PARAMETROS-VERIFICADOS.md`,
  con fuente y fecha. Un dato sin fuente oficial no se publica.
- **Neutralidad**: sin orientar el voto, sin recomendar productos, sin atribuir automáticamente cambios al gobierno de turno.
- **Privacidad**: nada de analítica, cookies de seguimiento ni envío de datos personales.

## Flujo
1. `npm ci`
2. Cambios pequeños; el repositorio debe compilar después de cada commit.
3. Antes de abrir una pull request: `npx nx run-many -t test build lint typecheck` y `node legacy/observatorio-v10/scripts/test-search.mjs`.
4. Lógica nueva en `libs/` con tests; las apps solo componen interfaz.

## Añadir un análisis al Observatorio
Define en `apps/observatorio-espana/src/app/core/analyses.ts`: pregunta, descripción, método, limitaciones, fuentes y cálculo.
`validateDefinition` (`@ca/analysis`) rechaza análisis sin fuentes, sin limitaciones o con lenguaje causal. Si falta una serie oficial,
publícalo como `pendiente` indicando la dependencia.
