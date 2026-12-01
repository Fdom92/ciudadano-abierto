# Mi Poder Adquisitivo

Ver cuánto ha perdido o ganado tu dinero con la inflación.

## Qué hace
- Inflación acumulada entre dos años
- Equivalencia de un importe
- Variación real de un salario y subida necesaria

## De dónde salen los datos
Inflación armonizada media anual de Eurostat (`data/historico.json`).

## Límites
- Media de toda la cesta; no rellena años sin dato
- Encadena tasas anuales publicadas con un decimal: puede diferir en centésimas del cociente de índices de Eurostat
  (2015-2025: 26,69 % frente a 26,65 % con `INX_A_AVG`). Misma base (2015 = 100); la diferencia es de redondeo

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve mi-poder-adquisitivo`
- Tests: `npx nx test mi-poder-adquisitivo`
- Build: `npx nx build mi-poder-adquisitivo` (el sitio completo: `npm run build:pages`)
