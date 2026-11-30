# Observatorio España

Entender la situación del país con datos oficiales, sin interpretaciones partidistas.

## Qué hace
- Ocho pilares: Tu bolsillo, Trabajo, Vivienda, Pensiones, Servicios públicos, Dinero público, Gobierno y elecciones, Tu territorio
- Análisis que relacionan varios indicadores, con contraste entre fuentes, matices y datos de origen
- Indicadores históricos con periodo, índice, comparación UE, hitos y descarga CSV
- Dinero público detallado, promesas, programas, verificaciones del debate y territorios
- Buscador ciudadano de la V10 y cuaderno personal (clave `oe-records`)

## De dónde salen los datos
Ficheros de `data/` (Eurostat, INE, Banco de España, MIVAU, Hacienda, SEPE, BOE y otras fuentes citadas en cada ficha). Motor de análisis `@ca/analysis`.

## Límites
- Fuentes secundarias señaladas: «Todo lo que pagas» (pensiones) y UGT (fijos discontinuos)
- Laboratorio de la deducción del IRPF de la V10 no portado: sus umbrales no están verificados

## Privacidad
Todo se calcula en el navegador. No hay cuentas, cookies de seguimiento ni analítica. Lo que se guarda, se guarda solo en este navegador.

## Desarrollo
- Servidor local: `npx nx serve observatorio-espana`
- Tests: `npx nx test observatorio-espana`
- Build: `npx nx build observatorio-espana` (el sitio completo: `npm run build:pages`)
