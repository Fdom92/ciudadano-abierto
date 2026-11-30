# Trámites Fácil

Hacer trámites habituales paso a paso.

## Qué hace
- Cuatro guías paso a paso, cada una con su dirección (`#/renovar-dni`, `#/clave`, `#/vida-laboral`, `#/certificado-digital`)
- Para cada trámite: qué es, quién puede hacerlo, qué necesitas, pasos, qué tener en cuenta y enlaces oficiales
- Buscador por necesidad

## De dónde salen los datos
Sedes oficiales (DNI electrónico, Cl@ve, sede de la Seguridad Social y sede de la FNMT), leídas el 30/11/2026. Contenido en `src/app/pages/tramites.ts`.

## Límites
- No se afirma nada que no diga la fuente (por ejemplo, precios de la videoidentificación de la FNMT)
- Empadronamiento, tarjeta sanitaria y certificados administrativos: pendientes de verificar

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve tramites-facil`
- Tests: `npx nx test tramites-facil`
- Build: `npx nx build tramites-facil` (el sitio completo: `npm run build:pages`)
