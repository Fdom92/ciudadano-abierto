# Mi Factura

Entender cada línea de la factura de la luz y comparar tarifas.

## Qué hace
- Desglose de energía, potencia, impuesto eléctrico, otros e IVA
- Coste medio por kWh
- Comparación de dos tarifas con ahorro mensual y anual

## De dónde salen los datos
Importes de la propia factura; IVA eléctrico 2026 (AEAT).

## Límites
- El tipo del impuesto eléctrico lo introduce la persona usuaria (no verificado)

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve mi-factura`
- Tests: `npx nx test mi-factura`
- Build: `npx nx build mi-factura` (el sitio completo: `npm run build:pages`)
