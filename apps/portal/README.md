# Ciudadano Abierto (portal)

Encontrar la herramienta adecuada para cada problema.

## Qué hace
- Presentación del proyecto y buscador de herramientas por lenguaje natural
- Catálogo por categorías con versión y estado
- Acerca del proyecto, privacidad, principios y borrado de todos los datos locales

## De dónde salen los datos
Catálogo y buscador de `@ca/search` (sin servidor).

## Límites
- Ninguna conocida.

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve portal`
- Tests: `npx nx test portal`
- Build: `npx nx build portal` (el sitio completo: `npm run build:pages`)
