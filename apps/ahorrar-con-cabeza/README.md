# Ahorrar con cabeza

Cuánto guardar para imprevistos y para la jubilación, y cuánto cuesta de verdad una deuda. Une las antiguas Aprende Finanzas y Mi Jubilación
(0.3); sus direcciones antiguas redirigen aquí.

## Qué hace
- Fondo de emergencia: cuánto deberías tener según tus gastos imprescindibles y en cuánto tiempo lo reúnes
- Jubilación: ahorro a largo plazo con tres rentabilidades, en euros de hoy, y enlace al simulador oficial de pensión de la Seguridad Social
- Deudas: cuota, intereses y qué parte de tus ingresos se llevan
- Interés compuesto: ejemplo educativo con dos rentabilidades

## De dónde salen los datos
Cálculos propios con fórmulas financieras estándar (`libs/calculators`) y los supuestos que introduces.

## Límites
- Ninguna rentabilidad futura está garantizada; no recomienda productos financieros
- No calcula la pensión pública

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve ahorrar-con-cabeza`
- Tests: `npx nx test ahorrar-con-cabeza`
- Build: `npx nx build ahorrar-con-cabeza` (el sitio completo: `npm run build:pages`)
