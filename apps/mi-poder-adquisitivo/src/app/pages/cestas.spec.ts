import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Historico } from '@ca/data-access';
import { CESTAS, porCesta } from './cestas';

const datos: Historico = JSON.parse(readFileSync(join(import.meta.dirname, '../../../../../data/historico.json'), 'utf8'));

describe('inflación por grupos de gasto', () => {
  it('todas las cestas existen en historico.json y son tasas de variación', () => {
    for (const c of CESTAS) expect(datos.series.find((s) => s.id === c.id)?.unit, c.id).toBe('% anual');
    expect(CESTAS[0]).toEqual({ id: 'inflacion-armonizada', nombre: 'Toda la cesta' });
  });

  it('calcula la inflación acumulada de cada cesta entre dos años', () => {
    const r = porCesta(datos, 1000, 2015, 2025);
    expect(r).toHaveLength(CESTAS.length);
    expect(r.every((x) => typeof x.inflacionAcumulada === 'number')).toBe(true);
    const total = r[0].inflacionAcumulada as number;
    expect(total).toBeGreaterThan(20);
    expect(r.find((x) => x.id === 'precios-alimentos')?.inflacionAcumulada).toBeGreaterThan(total);
    expect(r[0].equivalente).toBeCloseTo(1000 * (1 + total / 100), 0);
  });

  it('un grupo sin dato en un año del intervalo da null, sin rellenar', () => {
    const r = porCesta(datos, 1000, 2000, 2025);
    expect(r.find((x) => x.id === 'inflacion-subyacente')?.inflacionAcumulada).toBeNull();
    expect(r[0].inflacionAcumulada).not.toBeNull();
  });
});
