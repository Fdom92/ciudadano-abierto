# Aviso de caducidad de las cifras de la ley (versión 1.5, bloque 2)

## Por qué
Las calculadoras usan las cifras de `data/normativa/`. Hoy nada avisa cuando dejan de ser las del periodo en curso: «Estado de los datos»
solo vigila las series, y la pull request semanal solo se abre si cambian datos. El 1 de enero de 2027, once ficheros con `ejercicio: 2026`
(IRPF, cotización, RETA, SMI, IMV…) dejarían de ser los del año sin que nadie, ni el equipo ni la persona usuaria, lo supiera.

## Objetivos
- Ninguna cifra caduca sin que se vea: en la web, en GitHub y en la propia calculadora.
- Una sola regla, con tests, para todos los sitios donde se avisa.

## No objetivos
- Actualizar cifras (eso sigue siendo leer la fuente oficial y editar el JSON).
- Vigilar las series de `data/*.json` (ya lo hace «Estado de los datos»).

## Antiobjetivos
- Alarmar con cifras que no caducan: una norma sin fecha de fin no está «caducada», solo pide revisión periódica.
- Que una calculadora deje de calcular por una cifra caducada: avisa, no bloquea.

## Regla (acordada)
Para el periodo vigente (el último) de cada fichero, con la fecha de hoy:

| Situación | Estado |
|---|---|
| `vigencia.hasta` ya pasó, o `ejercicio` es anterior al año actual | `caducada` |
| Quedan 45 días o menos hasta `vigencia.hasta` o, si solo hay `ejercicio`, hasta el 31/12 de ese año | `caduca-pronto` |
| Sin `ejercicio` ni `vigencia.hasta`, y `fuente.consultado` hace más de 12 meses | `revisar` |
| En otro caso | `vigente` |

Si hay `vigencia.hasta`, manda sobre `ejercicio`.

## Dónde se avisa (acordado)
1. **Estado de los datos** (Observatorio España): tabla nueva «Cifras de la ley» con tema, ejercicio o vigencia, fecha de consulta,
   enlace a la fuente y estado; las caducadas y las que caducan pronto, primero.
2. **GitHub**: el workflow semanal «Actualizar datos» añade la lista al cuerpo de su pull request y mantiene abierta una incidencia
   «Cifras de la ley por revisar» mientras quede alguna `caducada` o `caduca-pronto` (la actualiza o la cierra cuando ya no hay).
   Así avisa también las semanas sin cambios de datos.
3. **Calculadoras**: aviso breve en las herramientas que usan una cifra `caducada`, p. ej. «Calculado con las tablas de 2026; las de 2027
   aún no están incorporadas». No se muestra para `caduca-pronto` ni `revisar`.

## Enfoques considerados
- **Regla en `@ca/calculators` (elegido)**: ya es el único punto que lee `data/normativa/`; exporta la regla pura y el estado de cada
  fichero, y las apps la importan (el lint lo permite: `type:util`).
- Regla en `@ca/data-access` junto a `frescura`: mezclaría series (en tiempo de ejecución) y normativa (al compilar).
- Solo un script en CI: no llegaría ni a la web ni a las calculadoras.

## Para quien lo construya
- La regla es una función pura con la fecha como parámetro (tests con fechas fijas: 7/12/2026, 1/1/2027…).
- El script del workflow debe usar la misma regla, no una copia: elegir cómo (p. ej., ejecutar el TypeScript con Node o compilarlo).
- Qué calculadoras usan qué fichero y dónde va el aviso en cada una, con el marco común de `libs/ui`.
- Textos en español y comprensibles sin conocimientos previos; accesibles (no solo color).
