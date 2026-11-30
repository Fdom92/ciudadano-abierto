# Ciudadano Abierto

Monorepo Nx + Angular (zoneless, signals). Todo el contenido y la interfaz, en español.

- Especificación: `docs/ESPECIFICACION-V0.1.md`; análisis interpretativos del Observatorio: `docs/OBSERVATORIO-ANALISIS.md`. Qué está hecho y qué falta: `docs/ESTADO.md`.
- Cifras normativas: solo las de `docs/PARAMETROS-VERIFICADOS.md`. Nunca inventar datos, URLs ni requisitos legales.
- Arranque en una máquina limpia: `npm ci`. Comprobación: `npx nx run-many -t test build`.
- Ejecutar tareas con `npx nx ...`; consultar `--help` antes de usar una opción desconocida.
- Datasets compartidos: `data/`. Librerías: `libs/` (`@ca/*`). Las apps no dependen entre sí.
- La migración del Observatorio España V10 está terminada; el original queda en el historial de git (eliminado el 30/11/2026).
  Sus 27 consultas de regresión del buscador se prueban en `libs/search/src/lib/observatorio/buscador.spec.ts`.
- Commits pequeños; el repositorio debe compilar después de cada uno.
