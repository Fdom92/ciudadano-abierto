# Observatorio Municipal

Conocer la situación de cualquier municipio.

## Qué hace
- Buscador de municipios sin tildes
- Ficha con población, paro registrado, renta neta media y deuda viva del ayuntamiento
- Enlace compartible a cada ficha (`?m=MU-código INE`)
- Comparación de la renta y la deuda por habitante con la media de la provincia y de España (cálculo propio, mismo año)

## De dónde salen los datos
INE (censo anual y Atlas de renta), SEPE (paro por municipios) y Hacienda (deuda viva de los ayuntamientos).

## Límites
- Paro registrado, no tasa EPA; recuentos menores de 5 ocultos
- Solo deuda financiera municipal

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve observatorio-municipal`
- Tests: `npx nx test observatorio-municipal`
- Build: `npx nx build observatorio-municipal` (el sitio completo: `npm run build:pages`)
