#!/usr/bin/env node
/**
 * Regenera las tablas de series de docs/DATA-SOURCES.md a partir de data/historico.json, vivienda.json y calidad.json.
 * Conserva el resto del documento (otras colecciones y parámetros normativos), que se mantiene a mano.
 *
 * Uso: node scripts/data/inventario-fuentes.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../..', import.meta.url).pathname;
const DOC = join(ROOT, 'docs/DATA-SOURCES.md');
const FICHEROS = ['historico.json', 'vivienda.json', 'calidad.json'];
/** Recopilaciones de terceros a partir de datos oficiales: se señalan en la interfaz. */
const SECUNDARIAS = ['todoloquepagas.com', 'ugt.es'];

const ultimo = (s) => s.labels.filter((_, i) => typeof s.values[i] === 'number').at(-1) ?? '—';
const clase = (url) => (SECUNDARIAS.some((d) => url.includes(d)) ? 'secundaria' : 'oficial');
const fecha = (d) => d.split('-').reverse().join('/');

let tablas = '';
let masReciente = '';
for (const f of FICHEROS) {
  const { series } = JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8'));
  tablas += `## \`${f}\`\n\n| Serie | Tema | Último periodo | Fuente | Clase |\n|---|---|---|---|---|\n`;
  for (const s of series) {
    tablas += `| ${s.name} (\`${s.id}\`) | ${s.topic} | ${ultimo(s)} | [${s.sourceLabel}](${s.sourceUrl}) | ${clase(s.sourceUrl)} |\n`;
    if ((s.updated ?? '') > masReciente) masReciente = s.updated;
  }
  tablas += '\n';
}

const doc = readFileSync(DOC, 'utf8');
const inicio = doc.indexOf('## `historico.json`');
const fin = doc.indexOf('## Otras colecciones');
if (inicio < 0 || fin < 0) throw new Error('No se encuentran las secciones de DATA-SOURCES.md');
const cabecera = doc.slice(0, inicio).replace(/\(edición del [^)]*\)/, `(edición del ${fecha(masReciente)})`);
writeFileSync(DOC, cabecera + tablas + doc.slice(fin));
console.log(`DATA-SOURCES.md: ${FICHEROS.length} ficheros, edición del ${fecha(masReciente)}.`);
