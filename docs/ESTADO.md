# Estado (29 de noviembre de 2026)

## Decisiones de la persona responsable
- Nx + Angular para todo.
- Observatorio España se migra **completo** a Angular en V0.1, sin perder funcionalidades.

## Hecho
- Workspace, portal y 15 apps generadas: **siguen siendo la plantilla vacía de Nx**.
- `libs/utilities`, `libs/storage` y `libs/data-access`, con tests.
- Datasets en `data/` (idénticos a la v10) y scripts de actualización en `scripts/data/`
  (rutas cambiadas a `data/`, **aún no ejecutados** desde su nueva ubicación).

## Pendiente, en este orden
1. `libs/calculators` (nómina, hipoteca/amortización, inflación, jubilación, balance familiar, agua, energía,
   factura, autónomo, finanzas) con tests de casos límite. Ahora solo tiene la plantilla.
2. `libs/ui`: cabecera, navegación, pie, tema claro/oscuro, gráficas, tablas, estados y fuentes. Referencia visual: CSS de `legacy/`.
3. `libs/search`: catálogo de herramientas y búsqueda tolerante; portar `buscador.js` e `intenciones.js` con sus 27 consultas como tests.
4. Migrar las 12 rutas de Observatorio: inicio, cuentas, politicas, electoral, contraste, datos, debate, programas,
   pactos, territorios, metodo, cuaderno. El cuaderno usa la clave local `oe-records`: hay que conservarla.
   El panel «actual» ya estaba desactivado en la v10 (`livePanel` devuelve vacío).
5. Portal y las 14 apps restantes; README y ROADMAP por app.
6. Build conjunto, GitHub Pages, workflow de datos y PWA.
7. Documentación de la sección 12 de la especificación.

## Diseño previsto para el despliegue
- Cada app se compila con `baseHref` `/<repo>/<app>/` y rutas hash, para que las recargas funcionen en Pages.
- Datos una sola vez en `/<repo>/datos/`; las apps los leen en `../datos/` (en desarrollo, `data/` como asset en `datos/`).

## Decisiones abiertas
- Licencia (la especificación pide software libre, sin concretar cuál).
- GitHub Pages con repositorio privado exige un plan de pago de GitHub; con repositorio público es gratis.
