# Mi Luz

Entender la factura de la luz, comparar dos tarifas y ver si compensan las placas solares. Une las antiguas Mi Factura y Mi Energía (0.3);
sus direcciones antiguas redirigen aquí.

## Qué hace
- Mi factura: desglose de energía, potencia, impuesto eléctrico, otros e IVA, y coste medio por kWh
- Comparar tarifas: con el mismo consumo, ahorro mensual y anual de una oferta frente a otra
- Placas solares: coste del consumo y simulador de autoconsumo con ahorro y años para recuperar la inversión

## De dónde salen los datos
Los importes de tu propia factura y los supuestos que introduces. IVA de 2026 según la AEAT e Impuesto Especial sobre la Electricidad
según la Ley 38/1992, art. 99 (tipo general 5,11269632 % por defecto, con su mínimo de 1 €/MWh), ambos en `docs/PARAMETROS-VERIFICADOS.md`.

## Límites
- No consulta ofertas de comercializadoras
- No elige el tipo del impuesto eléctrico por la fecha: en 2026 hubo meses al 0,5 % (y otros condicionados al IPC); se copia el de la factura
- Placas: sin degradación de paneles, cambios de precio ni subvenciones

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve mi-luz`
- Tests: `npx nx test mi-luz`
- Build: `npx nx build mi-luz` (el sitio completo: `npm run build:pages`)
