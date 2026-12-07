/**
 * Lista en Markdown las cifras de la ley (`data/normativa/`) caducadas o que caducan pronto, con la misma regla que la web
 * (`libs/calculators/src/lib/caducidad.ts`). Lo usa el workflow «Actualizar datos» para avisar en la pull request y en una incidencia.
 *
 * Uso (Node 22, ejecuta TypeScript sin compilar):
 *   node scripts/data/cifras-por-revisar.mts                     # con la fecha de hoy
 *   node scripts/data/cifras-por-revisar.mts --fecha 2027-01-02  # para probar
 *
 * (`--disable-warning=MODULE_TYPELESS_PACKAGE_JSON` quita el aviso de Node sobre el tipo de módulo de caducidad.ts.)
 *
 * Escribe el informe en la salida estándar (vacío si todo está al día) y termina siempre con 0.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type CifraNormativa, informeCaducidad, periodoEnVigor } from '../../libs/calculators/src/lib/caducidad.ts';

const NORMATIVA = join(import.meta.dirname, '../../data/normativa');

const i = process.argv.indexOf('--fecha');
const fecha = i > 0 ? process.argv[i + 1] : undefined;
if (fecha !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
  console.error('--fecha debe tener la forma AAAA-MM-DD');
  process.exit(2);
}
const hoy = fecha ? new Date(`${fecha}T12:00:00`) : new Date();

const cifras: CifraNormativa[] = readdirSync(NORMATIVA)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(NORMATIVA, f), 'utf8')))
  .map((d) => ({ id: d.id, titulo: d.titulo, periodo: periodoEnVigor(d.periodos, hoy) }));

const informe = informeCaducidad(cifras, hoy);
if (informe) console.log(informe);
