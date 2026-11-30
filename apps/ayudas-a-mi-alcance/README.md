# Ayudas a mi Alcance

Descubrir ayudas públicas estatales que podrían corresponder.

## Qué hace
- Cuestionario breve (edad, hogar, menores, ingresos, patrimonio, residencia, empleo, nacimiento)
- Para cada ayuda: «podría corresponderte», «revisa los requisitos» o «no parece corresponderte», con los motivos y una cuantía orientativa
- Ayudas: Ingreso Mínimo Vital, Complemento de Ayuda para la Infancia, nacimiento y cuidado de menor, prestación contributiva por desempleo

## De dónde salen los datos
Páginas oficiales de la Seguridad Social y del SEPE, leídas el 30/11/2026 (`docs/PARAMETROS-VERIFICADOS.md`). La lógica está en `src/app/pages/ayudas.ts`.

## Límites
- Orientación, no resolución: el organismo comprueba muchos más requisitos
- No calcula la duración ni los topes del paro, ni la base reguladora
- Subsidios, bono social y pensiones no contributivas, pendientes de verificar

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve ayudas-a-mi-alcance`
- Tests: `npx nx test ayudas-a-mi-alcance`
- Build: `npx nx build ayudas-a-mi-alcance` (el sitio completo: `npm run build:pages`)
