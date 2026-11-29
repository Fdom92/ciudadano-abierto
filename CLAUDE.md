# Ciudadano Abierto

Monorepo Nx + Angular (zoneless, signals). Todo el contenido y la interfaz, en español.

- Especificación: `docs/ESPECIFICACION-V0.1.md`; análisis interpretativos del Observatorio: `docs/OBSERVATORIO-ANALISIS.md`. Qué está hecho y qué falta: `docs/ESTADO.md`.
- Cifras normativas: solo las de `docs/PARAMETROS-VERIFICADOS.md`. Nunca inventar datos, URLs ni requisitos legales.
- Arranque en una máquina limpia: `npm ci`. Comprobación: `npx nx run-many -t test build`.
- Ejecutar tareas con `npx nx ...`; consultar `--help` antes de usar una opción desconocida.
- Datasets compartidos: `data/`. Librerías: `libs/` (`@ca/*`). Las apps no dependen entre sí.
- `legacy/observatorio-v10/` es el original de Observatorio España, solo como referencia para la migración.
  Su buscador se prueba con `node legacy/observatorio-v10/scripts/test-search.mjs` (27 consultas).
- Commits pequeños; el repositorio debe compilar después de cada uno.
