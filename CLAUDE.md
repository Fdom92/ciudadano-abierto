# Ciudadano Abierto

Monorepo Nx + Angular (zoneless, signals). Todo el contenido y la interfaz, en español.

- Cómo funciona y estructura: `README.md`; reglas, decisiones y recetas: `CONTRIBUTING.md`; capa de datos: `data/README.md`; análisis interpretativos del Observatorio: `docs/OBSERVATORIO-ANALISIS.md`. Qué está hecho y qué falta: `docs/ROADMAP.md` y `CHANGELOG.md`.
- Cifras normativas: solo las de `docs/PARAMETROS-VERIFICADOS.md`. Nunca inventar datos, URLs ni requisitos legales.
- Arranque en una máquina limpia: `npm ci`. Comprobación: `npx nx run-many -t test build`.
- Ejecutar tareas con `npx nx ...`; consultar `--help` antes de usar una opción desconocida.
- Todos los datos (series, normativa, contenido): `data/`, leídos solo desde las librerías. Librerías: `libs/` (`@ca/*`). Las apps no dependen entre sí.
- La migración del Observatorio España V10 está terminada; el original queda en el historial de git (eliminado el 30/11/2026).
  Sus 27 consultas de regresión del buscador se prueban en `libs/search/src/lib/observatorio/buscador.spec.ts`.
- Commits pequeños; el repositorio debe compilar después de cada uno.
