/**
 * Reparte los datos municipales para que el Observatorio Municipal no descargue España entera: genera en `data/municipios/`
 * el índice para buscar (`indice.json`), una parte por provincia (`pr-28.json`…) y las medias de provincia y España (`medias.json`),
 * a partir de `territorios.json`, `paro-municipal.json`, `deuda-municipal.json` y `renta-municipal.json`.
 *
 * Ejecutarlo después de actualizar esos ficheros (una vez al año, con `territorios.py` y `finanzas-territoriales.py`). Un test
 * comprueba que los derivados están al día.
 *
 * Uso: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/data/municipios-por-partes.mts
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { generarPartes } from '../../apps/observatorio-municipal/src/app/pages/partes.ts';

const DATA = join(import.meta.dirname, '../../data');
const SALIDA = join(DATA, 'municipios');
const leer = (f: string) => JSON.parse(readFileSync(join(DATA, f), 'utf8'));

const { indice, provincias, medias } = generarPartes(
  leer('territorios.json'),
  leer('paro-municipal.json'),
  leer('deuda-municipal.json'),
  leer('renta-municipal.json'),
);

mkdirSync(SALIDA, { recursive: true });
// Las provincias que ya no existan en las fuentes no deben quedar publicadas.
for (const f of readdirSync(SALIDA)) if (/^pr-.*\.json$/.test(f)) rmSync(join(SALIDA, f));
const escribir = (f: string, d: unknown) => writeFileSync(join(SALIDA, f), JSON.stringify(d) + '\n');
escribir('indice.json', indice);
escribir('medias.json', medias);
for (const [cod, parte] of Object.entries(provincias)) escribir(`pr-${cod}.json`, parte);
console.log(`data/municipios/: índice con ${indice.municipios.length} municipios, ${Object.keys(provincias).length} provincias y medias.`);
