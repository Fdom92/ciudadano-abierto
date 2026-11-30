import type { Percepcion } from './percepcion';
import { preocupaciones, principalesProblemas, PROBLEMAS_POR_PILAR } from './percepcion';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const real = JSON.parse(readFileSync(resolve(__dirname, '../../../../data/percepcion.json'), 'utf8')) as Percepcion;

describe('percepción (CIS)', () => {
  it('ordena los problemas de un pilar y da su puesto y su evolución', () => {
    const p: Percepcion = {
      actualizado: '',
      fuente: { nombre: '', web: '' },
      pregunta: '',
      nota: '',
      barometros: [
        { estudio: '1', titulo: '', mes: '2026-10', url: '', problemas: [{ nombre: 'La vivienda', primero: 20, total: 40 }] },
        {
          estudio: '2',
          titulo: '',
          mes: '2026-11',
          url: '',
          problemas: [
            { nombre: 'El paro', primero: 5, total: 10 },
            { nombre: 'La vivienda', primero: 30, total: 60 },
          ],
        },
      ],
    };
    const v = preocupaciones(p, 'vivienda');
    expect(v[0]).toMatchObject({ nombre: 'La vivienda', total: 60, puesto: 1, de: 2 });
    expect(v[0].evolucion).toEqual([
      { mes: '2026-10', total: 40 },
      { mes: '2026-11', total: 60 },
    ]);
    expect(principalesProblemas(p, 1)[0].nombre).toBe('La vivienda');
  });
  it('los nombres de PROBLEMAS_POR_PILAR existen en el barómetro real', () => {
    const nombres = new Set(real.barometros.flatMap((b) => b.problemas.map((x) => x.nombre)));
    for (const lista of Object.values(PROBLEMAS_POR_PILAR)) for (const n of lista) expect(nombres).toContain(n);
  });
});
