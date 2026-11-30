# Mi Jubilación

Simular el ahorro para la jubilación.

## Qué hace
- Capital final en euros corrientes y de hoy
- Tres escenarios de rentabilidad elegidos por la persona usuaria
- Evolución año a año

## De dónde salen los datos
Interés compuesto con capitalización mensual (`@ca/calculators`).

## Límites
- No es una previsión ni recomienda productos
- No calcula la pensión pública

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve mi-jubilacion`
- Tests: `npx nx test mi-jubilacion`
- Build: `npx nx build mi-jubilacion` (el sitio completo: `npm run build:pages`)
