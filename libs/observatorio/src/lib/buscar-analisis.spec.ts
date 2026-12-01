import type { ObservatorioData } from '@ca/search';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buscarAnalisis } from './buscar-analisis';

const DATA = resolve(__dirname, '../../../../data');
const d: ObservatorioData = {};
for (const n of ['historico', 'vivienda', 'calidad', 'cuentas', 'detalle-gasto', 'compromisos'])
  d[n] = JSON.parse(readFileSync(resolve(DATA, n + '.json'), 'utf8'));
d['all'] = ['historico', 'vivienda', 'calidad'].flatMap((n) => d[n].series);

const primero = (q: string) => buscarAnalisis(q, d)[0]?.id;

describe('buscarAnalisis: las preguntas de ejemplo del buscador tienen respuesta', () => {
  it.each([
    ['¿Cobro más de verdad?', 'salarios-inflacion'],
    ['¿Dónde va el dinero?', 'cada-100-euros'],
    ['¿Dónde van mis impuestos?', 'cada-100-euros'],
    ['¿Ha subido la vivienda más que los sueldos?', 'vivienda-renta'],
    ['cuanto cobro de verdad', 'salarios-inflacion'],
  ])('%s → %s', (q, id) => expect(primero(q)).toBe(id));

  it('calcula la cifra principal del análisis', () => {
    const r = buscarAnalisis('¿Cobro más de verdad?', d)[0];
    expect(r.valor).toMatch(/\d/);
    expect(r.etiqueta.length).toBeGreaterThan(10);
  });

  it('no responde con un análisis ante una consulta sin relación', () => {
    expect(buscarAnalisis('xyzzy', d)).toEqual([]);
    expect(buscarAnalisis('Sevilla', d)).toEqual([]);
  });
});
